import { NextRequest, NextResponse } from "next/server";
import { indexResumeChunks } from "@/lib/pinecone";
import { storage } from "@/lib/storage";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { extractResumeTextFromFile, ResumeParseError } from "@/lib/resume-parser";

export async function POST(req: NextRequest) {
  try {
    const authenticated = await getAuthenticatedUser(req);
    if (!authenticated) {
      return NextResponse.json(
        { error: "Unauthenticated. Please log in to upload a resume." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const userId = authenticated.id;

    let resumeText = "";
    let fileName = "resume.pdf";
    try {
      const parsed = await extractResumeTextFromFile(file, {
        maxSizeBytes: 10 * 1024 * 1024,
        minChars: 50,
        allowedTypes: ["pdf"],
      });
      resumeText = parsed.text;
      fileName = parsed.fileName;
    } catch (err) {
      if (err instanceof ResumeParseError) {
        return NextResponse.json({ error: err.message }, { status: err.statusCode });
      }
      throw err;
    }

    // Index into Pinecone and persist raw resume_text in parallel
    const [indexResult] = await Promise.all([
      indexResumeChunks({
        userId,
        resumeText,
        fileName,
      }),
      storage.saveResumeText(userId, resumeText, {
        full_name: authenticated.fullName,
        target_role: authenticated.targetRole,
      }),
    ]);

    return NextResponse.json({
      ok: true,
      extractedChars: resumeText.length,
      chunkCount: indexResult.chunkCount,
      sections: indexResult.sections,
      sampleChunks: indexResult.sampleChunks,
      storage: indexResult.storage,
      message: `Resume successfully parsed into ${indexResult.chunkCount} semantic chunks and indexed via ${
        indexResult.storage === "pinecone" ? "Pinecone Serverless" : "local vector memory"
      }.`,
    });
  } catch (err) {
    console.error("Resume upload & indexing error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to process resume and index into Pinecone" },
      { status: 500 }
    );
  }
}
