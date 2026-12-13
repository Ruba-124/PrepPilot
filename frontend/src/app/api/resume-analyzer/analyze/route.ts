import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { storage } from "@/lib/storage";
import {
  cleanResumeText,
  extractResumeTextFromFile,
  ResumeParseError,
} from "@/lib/resume-parser";
import {
  buildDeterministicAtsEvaluation,
  runDeterministicAtsChecks,
} from "@/lib/ats-analyzer";
import { analyzeResumeAtsWithGemini, GeminiServiceError } from "@/lib/gemini";

export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB
const MIN_RESUME_CHARS = 80;

const analyzePayloadSchema = z.object({
  targetRole: z
    .string()
    .trim()
    .min(2, "Target role must be at least 2 characters.")
    .max(120, "Target role must be 120 characters or less."),
  jobDescription: z
    .string()
    .trim()
    .max(12000, "Job description must be 12,000 characters or less.")
    .optional()
    .nullable(),
  fileName: z.string().trim().max(255).optional(),
  resumeText: z.string().optional(),
  useExistingResume: z.boolean().optional(),
});

export async function POST(request: NextRequest) {
  try {
    // 1. Verify authentication strictly on the server
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthenticated. Please log in to analyze your resume." },
        { status: 401 }
      );
    }

    const contentType = (request.headers.get("content-type") || "").toLowerCase();

    let rawTargetRole = "";
    let rawJobDescription: string | null = null;
    let rawResumeText = "";
    let fileName = "";
    let useExistingResume = false;
    let uploadedFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const fileEntry = formData.get("file");
      uploadedFile = fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;

      rawTargetRole = String(formData.get("targetRole") || "");
      const jdVal = formData.get("jobDescription");
      rawJobDescription = typeof jdVal === "string" && jdVal.trim() ? jdVal.trim() : null;
      const rtVal = formData.get("resumeText");
      rawResumeText = typeof rtVal === "string" ? rtVal : "";
      const fnVal = formData.get("fileName");
      fileName = typeof fnVal === "string" ? fnVal.trim() : "";
      useExistingResume = String(formData.get("useExistingResume") || "").toLowerCase() === "true";
    } else if (contentType.includes("application/json")) {
      let jsonBody: any;
      try {
        jsonBody = await request.json();
      } catch {
        return NextResponse.json(
          { success: false, error: "Invalid JSON request payload." },
          { status: 400 }
        );
      }
      rawTargetRole = String(jsonBody?.targetRole || "");
      rawJobDescription =
        typeof jsonBody?.jobDescription === "string" && jsonBody.jobDescription.trim()
          ? jsonBody.jobDescription.trim()
          : null;
      rawResumeText = typeof jsonBody?.resumeText === "string" ? jsonBody.resumeText : "";
      fileName = typeof jsonBody?.fileName === "string" ? jsonBody.fileName.trim() : "";
      useExistingResume = Boolean(jsonBody?.useExistingResume);
    } else {
      return NextResponse.json(
        {
          success: false,
          error: "Unsupported Content-Type. Send multipart/form-data or application/json.",
        },
        { status: 400 }
      );
    }

    // 2. Validate structured fields
    const validation = analyzePayloadSchema.safeParse({
      targetRole: rawTargetRole,
      jobDescription: rawJobDescription,
      fileName: fileName || undefined,
      resumeText: rawResumeText || undefined,
      useExistingResume,
    });

    if (!validation.success) {
      const firstIssue = validation.error.issues[0]?.message || "Invalid request input.";
      return NextResponse.json(
        { success: false, error: firstIssue, details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { targetRole, jobDescription } = validation.data;
    if (jobDescription && jobDescription.length < 20) {
      return NextResponse.json(
        {
          success: false,
          error: "Job description is too short. Please paste at least 20 characters or leave it blank.",
        },
        { status: 400 }
      );
    }

    // 3. Extract or resolve resume text without touching interview prep's profiles.resume_text or Pinecone
    let extractedResumeText = "";
    let resolvedFileName = fileName;

    if (uploadedFile) {
      try {
        const parsed = await extractResumeTextFromFile(uploadedFile, {
          maxSizeBytes: MAX_FILE_BYTES,
          minChars: MIN_RESUME_CHARS,
          allowedTypes: ["pdf", "docx"],
        });
        extractedResumeText = parsed.text;
        resolvedFileName = resolvedFileName || parsed.fileName;
      } catch (err) {
        if (err instanceof ResumeParseError) {
          return NextResponse.json({ success: false, error: err.message }, { status: err.statusCode });
        }
        throw err;
      }
    } else if (useExistingResume) {
      const profile = await storage.getProfile(user.id);
      const existing = cleanResumeText(profile?.resume_text || "");
      if (!existing || existing.length < MIN_RESUME_CHARS) {
        return NextResponse.json(
          {
            success: false,
            error: "No previously uploaded resume found in your profile. Please upload a PDF or DOCX file.",
          },
          { status: 400 }
        );
      }
      extractedResumeText = existing;
      resolvedFileName = resolvedFileName || "Previously Uploaded Resume";
    } else if (rawResumeText) {
      const cleaned = cleanResumeText(rawResumeText);
      if (cleaned.length < MIN_RESUME_CHARS) {
        return NextResponse.json(
          {
            success: false,
            error: `Resume text is too short (minimum ${MIN_RESUME_CHARS} characters required).`,
          },
          { status: 400 }
        );
      }
      extractedResumeText = cleaned;
      resolvedFileName = resolvedFileName || "Pasted Resume Text";
    } else {
      return NextResponse.json(
        {
          success: false,
          error:
            "Please upload a PDF/DOCX resume, provide resume text, or select your previously uploaded resume.",
        },
        { status: 400 }
      );
    }

    // 4. Hybrid Evaluation: Deterministic ATS Rule Checks + Structured Gemini Evaluation
    const ruleSignals = runDeterministicAtsChecks({
      resumeText: extractedResumeText,
      targetRole,
      jobDescription: jobDescription || undefined,
    });

    let geminiResult;
    let evaluationMode: "gemini" | "deterministic-fallback" = "gemini";
    let aiWarning: string | null = null;

    try {
      geminiResult = await analyzeResumeAtsWithGemini({
        resumeText: extractedResumeText,
        targetRole,
        jobDescription: jobDescription || undefined,
        ruleSignals,
      });
    } catch (err) {
      if (err instanceof GeminiServiceError && [401, 402, 429, 502, 503, 504].includes(err.statusCode)) {
        console.warn(
          `[ResumeAnalyzer] Gemini unavailable (${err.statusCode}), falling back to deterministic ATS engine:`,
          err.message
        );
        geminiResult = buildDeterministicAtsEvaluation({
          targetRole,
          jobDescription: jobDescription || undefined,
          ruleSignals,
        });
        evaluationMode = "deterministic-fallback";
        aiWarning = err.message;
      } else {
        throw err;
      }
    }

    // 5. Persist completed analysis record into Supabase public.resume_analyses
    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Database client is not configured." },
        { status: 500 }
      );
    }

    const recordToInsert = {
      user_id: user.id,
      file_name: resolvedFileName,
      resume_text: extractedResumeText,
      target_role: targetRole,
      job_description: jobDescription || null,
      ats_score: geminiResult.ats_score,
      score_breakdown: geminiResult.score_breakdown,
      strengths: geminiResult.strengths,
      weaknesses: geminiResult.weaknesses,
      missing_keywords: {
        found_keywords: geminiResult.found_keywords,
        missing_keywords: geminiResult.missing_keywords,
      },
      formatting_feedback: geminiResult.formatting_feedback,
      improvement_suggestions: geminiResult.improvement_suggestions,
      priority_action_plan: geminiResult.priority_action_plan,
      created_at: new Date().toISOString(),
    };

    const { data: savedAnalysis, error: insertError } = await supabase
      .from("resume_analyses")
      .insert(recordToInsert)
      .select()
      .single();

    if (insertError) {
      console.error("Supabase resume_analyses insert error:", insertError);
      return NextResponse.json(
        {
          success: false,
          error: "Failed to save resume analysis to Supabase database.",
          details: insertError.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        analysis: savedAnalysis,
        evaluationMode,
        aiWarning,
        ruleSignals: {
          wordCount: ruleSignals.wordCount,
          metricsCount: ruleSignals.metricsCount,
          bulletCount: ruleSignals.bulletCount,
          detectedSections: ruleSignals.detectedSections,
          missingSections: ruleSignals.missingSections,
          contactInfo: ruleSignals.contactInfo,
        },
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("Resume analyzer POST error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Failed to analyze resume.",
      },
      { status: 500 }
    );
  }
}
