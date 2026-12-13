import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { buildDeterministicSectionRewrite } from "@/lib/ats-analyzer";
import {
  rewriteResumeSectionWithGemini,
  GeminiServiceError,
} from "@/lib/gemini";

export const dynamic = "force-dynamic";

const rewritePayloadSchema = z.object({
  analysisId: z
    .string()
    .uuid("Invalid analysis ID format.")
    .optional()
    .nullable(),
  sectionType: z.enum(
    ["summary", "project_bullets", "experience_bullets", "skills"],
    {
      errorMap: () => ({
        message:
          "sectionType must be one of: summary, project_bullets, experience_bullets, skills.",
      }),
    }
  ),
  originalText: z
    .string()
    .trim()
    .min(15, "Please provide at least 15 characters of resume text to improve.")
    .max(6000, "Resume section text must be 6,000 characters or less."),
  targetRole: z
    .string()
    .trim()
    .min(2, "Target role must be at least 2 characters.")
    .max(120, "Target role must be 120 characters or less.")
    .optional(),
  jobDescription: z
    .string()
    .trim()
    .max(12000, "Job description must be 12,000 characters or less.")
    .optional()
    .nullable(),
});

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user strictly on the server
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthenticated. Please log in to use the AI Resume Section Improver.",
        },
        { status: 401 }
      );
    }

    let jsonBody: unknown;
    try {
      jsonBody = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request payload." },
        { status: 400 }
      );
    }

    const validation = rewritePayloadSchema.safeParse(jsonBody);
    if (!validation.success) {
      const firstIssue = validation.error.issues[0]?.message || "Invalid request parameters.";
      return NextResponse.json(
        { success: false, error: firstIssue, details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const {
      analysisId,
      sectionType,
      originalText,
      targetRole: inputTargetRole,
      jobDescription: inputJobDescription,
    } = validation.data;

    if (inputJobDescription && inputJobDescription.length > 0 && inputJobDescription.length < 20) {
      return NextResponse.json(
        {
          success: false,
          error: "Job description is too short. Paste at least 20 characters or leave it blank.",
        },
        { status: 400 }
      );
    }

    // 2. Fetch saved analysis context from Supabase if analysisId is provided (strictly scoped to user.id)
    let savedTargetRole: string | undefined;
    let savedJobDescription: string | null = null;
    let missingKeywords: string[] = [];
    let weaknesses: string[] = [];

    if (analysisId) {
      const adminDb = getSupabaseAdminClient();
      const supabase = adminDb || (await createSupabaseServerClient());
      if (!supabase) {
        return NextResponse.json(
          { success: false, error: "Database client is not configured." },
          { status: 500 }
        );
      }

      const { data: analysis, error: lookupError } = await supabase
        .from("resume_analyses")
        .select("id, user_id, target_role, job_description, missing_keywords, weaknesses")
        .eq("id", analysisId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (lookupError) {
        console.error("Supabase rewrite-section analysis lookup error:", lookupError);
        return NextResponse.json(
          {
            success: false,
            error: "Failed to load saved resume analysis context.",
            details: lookupError.message,
          },
          { status: 500 }
        );
      }

      if (!analysis) {
        return NextResponse.json(
          { success: false, error: "Saved resume analysis not found or access denied." },
          { status: 404 }
        );
      }

      savedTargetRole = analysis.target_role || undefined;
      savedJobDescription = analysis.job_description || null;
      if (Array.isArray(analysis.missing_keywords?.missing_keywords)) {
        missingKeywords = analysis.missing_keywords.missing_keywords;
      }
      if (Array.isArray(analysis.weaknesses)) {
        weaknesses = analysis.weaknesses;
      }
    }

    const resolvedTargetRole = inputTargetRole || savedTargetRole;
    if (!resolvedTargetRole || resolvedTargetRole.trim().length < 2) {
      return NextResponse.json(
        {
          success: false,
          error: "targetRole is required when no saved analysis target role is available.",
        },
        { status: 400 }
      );
    }

    const resolvedJobDescription =
      inputJobDescription && inputJobDescription.length > 0
        ? inputJobDescription
        : savedJobDescription || undefined;

    // 3. Call Google Gemini API with strict anti-fabrication rules (fallback to deterministic cleanup if credits/quota exhausted)
    let rewriteResult;
    let evaluationMode: "gemini" | "deterministic-fallback" = "gemini";
    let aiWarning: string | null = null;

    try {
      rewriteResult = await rewriteResumeSectionWithGemini({
        sectionType,
        originalText,
        targetRole: resolvedTargetRole,
        jobDescription: resolvedJobDescription,
        analysisContext: {
          missingKeywords,
          weaknesses,
        },
      });
    } catch (err) {
      if (err instanceof GeminiServiceError && [401, 402, 429, 502, 503, 504].includes(err.statusCode)) {
        console.warn(
          `[ResumeSectionImprover] Gemini unavailable (${err.statusCode}), using deterministic cleanup fallback:`,
          err.message
        );
        rewriteResult = buildDeterministicSectionRewrite({
          sectionType,
          originalText,
          targetRole: resolvedTargetRole,
          analysisContext: {
            missingKeywords,
          },
        });
        evaluationMode = "deterministic-fallback";
        aiWarning = err.message;
      } else {
        throw err;
      }
    }

    return NextResponse.json(
      {
        success: true,
        analysisId: analysisId || null,
        sectionType,
        targetRole: resolvedTargetRole,
        originalText,
        variations: rewriteResult.variations,
        explanation: rewriteResult.explanation,
        evaluationMode,
        aiWarning,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("Resume section rewrite API error:", err);
    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred while improving your resume section.",
        details: err?.message,
      },
      { status: 500 }
    );
  }
}
