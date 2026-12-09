import { NextRequest, NextResponse } from "next/server";
import { storage } from "@/lib/storage";
import { getAuthenticatedUser } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const authenticated = await getAuthenticatedUser(req);
    if (!authenticated) {
      return NextResponse.json({ error: "Unauthenticated." }, { status: 401 });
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
    const profile = await storage.getProfile(userId);
    const hasResume = Boolean(profile?.resume_text && profile.resume_text.length > 50);

    return NextResponse.json({
      hasResume,
      charCount: profile?.resume_text?.length || 0,
      preview: profile?.resume_text ? profile.resume_text.slice(0, 300) + "..." : null,
    });
  } catch (err) {
    console.error("Resume status error:", err);
    return NextResponse.json({ error: "Failed to fetch resume status" }, { status: 500 });
  }
}
