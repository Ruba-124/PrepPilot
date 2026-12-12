import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { getAuthenticatedUser } from "@/lib/auth-session";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authenticated = await getAuthenticatedUser(req);
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthenticated." }, { status: 401 });
    }

    const { id } = params;
    const [session, questions, answers] = await Promise.all([
      storage.getSession(id),
      storage.getQuestions(id),
      storage.getAnswers(id),
    ]);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (session.user_id !== authenticated.id && authenticated.role !== "admin") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const questionsWithAnswers = questions.map((q) => ({
      ...q,
      answers: answers.filter((a) => a.question_id === q.id),
    }));

    return NextResponse.json({ session, questions: questionsWithAnswers });
  } catch (err) {
    console.error("Get session error:", err);
    return NextResponse.json({ error: "Failed to load session" }, { status: 500 });
  }
}
