import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { getAuthenticatedUser } from "@/lib/auth-session";

export async function POST(
  req: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  try {
    const authenticated = await getAuthenticatedUser(req);
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthenticated." }, { status: 401 });
    }

    const { sessionId } = params;
    const [session, answers] = await Promise.all([
      storage.getSession(sessionId),
      storage.getAnswers(sessionId),
    ]);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (session.user_id !== authenticated.id && authenticated.role !== "admin") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const validScores = answers
      .map((a) => a.score)
      .filter((s): s is number => typeof s === "number" && !isNaN(s));

    const overallScore =
      validScores.length > 0
        ? Math.round(validScores.reduce((sum, val) => sum + val, 0) / validScores.length)
        : null;

    const updated = await storage.updateSession(sessionId, {
      status: "completed",
      completed_at: new Date().toISOString(),
      overall_score: overallScore,
    });

    return NextResponse.json({ session: updated });
  } catch (err) {
    console.error("Complete session error:", err);
    return NextResponse.json({ error: "Failed to complete session" }, { status: 500 });
  }
}
