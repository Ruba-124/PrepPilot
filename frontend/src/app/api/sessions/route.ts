import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { storage } from "@/lib/storage";
import { generateQuestions } from "@/lib/gemini";
import { queryResumeContext } from "@/lib/pinecone";
import { getAuthenticatedUser } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

const createSessionSchema = z.object({
  userId: z.string().optional(),
  role: z.string().min(2),
  domain: z.string().optional(),
  difficulty: z.enum(["entry", "mid", "senior"]).optional().default("mid"),
  useResume: z.boolean().optional().default(false),
  questionCount: z.number().int().min(2).max(15).optional().default(5),
});

export async function POST(req: NextRequest) {
  try {
    const authenticated = await getAuthenticatedUser(req);
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthenticated. Please log in first." }, { status: 401 });
    }

    const body = await req.json();
    const parseResult = createSessionSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json({ error: parseResult.error.flatten() }, { status: 400 });
    }

    const { role, domain, difficulty, useResume, questionCount } = parseResult.data;
    const userId = authenticated.id;

    let resumeChunks: string[] = [];
    let resumeText: string | undefined;

    // Run Pinecone query, profile fallback lookup, and session creation concurrently
    const [retrieved, profile, session] = await Promise.all([
      useResume
        ? queryResumeContext({
            userId,
            query: `${role} ${domain || ""} key projects technologies architecture accomplishments technical challenges`,
            topK: 5,
          })
        : Promise.resolve([]),
      useResume ? storage.getProfile(userId) : Promise.resolve(null),
      storage.createSession({ userId, role, domain }),
    ]);

    if (retrieved.length > 0) {
      resumeChunks = retrieved.map((r) => r.text);
    } else if (profile?.resume_text) {
      resumeText = profile.resume_text;
    }

    const generated = await generateQuestions({
      role,
      domain,
      difficulty,
      resumeChunks,
      resumeText,
      count: questionCount,
    });

    const questionRows = generated.map((q, i) => ({
      session_id: session.id,
      order_index: i,
      prompt: q.prompt,
      category: q.category,
      tailored_from_resume: q.tailoredFromResume,
      resume_snippet: q.resumeContextSnippet,
      rubric_criteria: q.rubricCriteria,
    }));

    const questions = await storage.insertQuestions(questionRows);

    return NextResponse.json({
      session,
      questions,
      retrievedChunksCount: resumeChunks.length,
    });
  } catch (err) {
    console.error("Create session error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create session and generate questions" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const authenticated = await getAuthenticatedUser(req);
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthenticated. Please log in first." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const requestedUserId = searchParams.get("userId");
    if (
      requestedUserId &&
      requestedUserId !== authenticated.id &&
      authenticated.role !== "admin"
    ) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const userId =
      requestedUserId && authenticated.role === "admin"
        ? requestedUserId
        : authenticated.id;
    const sessions = await storage.listSessions(userId);
    return NextResponse.json({ sessions });
  } catch (err) {
    console.error("List sessions error:", err);
    return NextResponse.json({ error: "Failed to fetch sessions" }, { status: 500 });
  }
}
