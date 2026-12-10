import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { storage } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const authenticated = await getAuthenticatedUser(request);
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: "Unauthenticated. Please sign in to view your dashboard." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const requestedUserId = searchParams.get("userId");

    // Enforce strict tenant isolation: students can only read their own dashboard/progress
    if (
      requestedUserId &&
      requestedUserId !== "null" &&
      requestedUserId !== "undefined" &&
      requestedUserId !== authenticated.id &&
      authenticated.role !== "admin"
    ) {
      return NextResponse.json(
        { success: false, error: "Forbidden. You may only access your own learning progress and dashboard." },
        { status: 403 }
      );
    }

    const userId =
      requestedUserId &&
      requestedUserId !== "null" &&
      requestedUserId !== "undefined" &&
      authenticated.role === "admin"
        ? requestedUserId
        : authenticated.id;

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    // 1. Fetch user profile from Supabase profiles table
    let profile = null;
    if (supabase) {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      profile = data;
    }

    if (!profile) {
      profile = await storage.getProfile(userId);
    }

    const fullName =
      (profile?.full_name && profile.full_name !== "Candidate" ? profile.full_name : null) ||
      authenticated?.fullName ||
      profile?.full_name ||
      "Candidate";
    const targetRole = profile?.target_role || authenticated?.targetRole || "";

    // 2. Fetch ONLY this candidate's sessions from Supabase PostgreSQL
    let allSessions: any[] = [];
    if (supabase) {
      const { data: dbSessions } = await supabase
        .from("sessions")
        .select("*, questions(*, answers(*))")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (dbSessions) {
        allSessions = dbSessions;
      }
    }

    if (allSessions.length === 0) {
      allSessions = await storage.listSessions(userId);
    }

    const getSessionAnswerCount = (s: any) =>
      (s.questions || []).reduce(
        (sum: number, q: any) => sum + (Array.isArray(q.answers) ? q.answers.length : 0),
        0
      );

    // Exclude abandoned in_progress sessions with 0 submitted answers
    const visibleSessions = allSessions.filter(
      (s) => s.status !== "in_progress" || getSessionAnswerCount(s) > 0
    );

    const completedSessions = visibleSessions.filter((s) => s.status === "completed");
    const inProgressSessions = visibleSessions.filter((s) => s.status === "in_progress");

    const scores = completedSessions
      .map((s) => (s.overall_score != null ? Number(s.overall_score) : null))
      .filter((sc): sc is number => sc !== null);

    const avgScore =
      scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const peakScore = scores.length > 0 ? Math.max(...scores) : 0;
    const certificates = scores.filter((sc) => sc >= 70).length;

    // Aggregate answers across all candidate sessions
    const allAnswers: any[] = [];
    allSessions.forEach((s) => {
      const qs = s.questions || [];
      qs.forEach((q: any) => {
        const ansList = q.answers || [];
        ansList.forEach((a: any) => {
          allAnswers.push({ ...a, category: q.category || "Technical" });
        });
      });
    });

    const questionsDone = allAnswers.length;
    const questionsHighScored = allAnswers.filter(
      (a) => a.score != null && Number(a.score) >= 75
    ).length;

    // 3. Aggregate Areas to Improve (Weaknesses)
    const weaknessMap: Record<string, number> = {};
    allAnswers.forEach((a) => {
      if (Array.isArray(a.weaknesses)) {
        a.weaknesses.forEach((w: string) => {
          const clean = w.trim();
          if (clean) {
            weaknessMap[clean] = (weaknessMap[clean] || 0) + 1;
          }
        });
      }
    });

    const areasToImprove = Object.entries(weaknessMap)
      .map(([text, count]) => ({ text, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    // 4. Aggregate Top Strengths
    const strengthMap: Record<string, number> = {};
    allAnswers.forEach((a) => {
      if (Array.isArray(a.strengths)) {
        a.strengths.forEach((st: string) => {
          const clean = st.trim();
          if (clean) {
            strengthMap[clean] = (strengthMap[clean] || 0) + 1;
          }
        });
      }
    });

    const topStrengths = Object.entries(strengthMap)
      .map(([text, count]) => ({ text, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    // 5. Aggregate Score by Category (exclude System Design and Resume Deep-Dive from dashboard metrics)
    const categoryMap: Record<string, { totalScore: number; count: number }> = {};
    allAnswers.forEach((a) => {
      const cat = a.category || "Technical";
      if (/system[\s-]?design|resume[\s-]?deep[\s-]?dive/i.test(cat)) return;
      if (!categoryMap[cat]) {
        categoryMap[cat] = { totalScore: 0, count: 0 };
      }
      if (a.score != null) {
        categoryMap[cat].totalScore += Number(a.score);
        categoryMap[cat].count += 1;
      }
    });

    const scoreByCategory = Object.entries(categoryMap).map(([name, data]) => ({
      name,
      score: data.count > 0 ? Math.round(data.totalScore / data.count) : 0,
      questionCount: data.count,
    }));

    // Default categories if no answers recorded yet
    if (scoreByCategory.length === 0) {
      scoreByCategory.push(
        { name: "Technical", score: 0, questionCount: 0 },
        { name: "General", score: 0, questionCount: 0 },
        { name: "Behavioral", score: 0, questionCount: 0 }
      );
    }

    // 6. Map Interview History
    const interviewHistory = visibleSessions.map((s) => {
      const sQuestions = s.questions || [];
      const sAnswers = sQuestions.flatMap((q: any) => q.answers || []);
      const highScored = sAnswers.filter((a: any) => a.score != null && Number(a.score) >= 75).length;

      return {
        id: s.id,
        role: s.role || "Technical Candidate",
        domain: s.domain || "General",
        status: s.status,
        createdAt: s.created_at,
        questionsAnswered: sAnswers.length,
        highScoreQuestions: highScored,
        overallScore: s.overall_score != null ? Math.round(Number(s.overall_score)) : null,
      };
    });

    return NextResponse.json({
      success: true,
      user: {
        id: userId,
        fullName,
        targetRole,
        role: profile?.role || authenticated?.role || "user",
        createdAt: profile?.created_at || new Date().toISOString(),
      },
      stats: {
        interviewsGiven: completedSessions.length,
        avgScore,
        peakScore,
        questionsDone,
        questionsHighScored,
        certificates,
        totalSessions: visibleSessions.length,
      },
      areasToImprove,
      topStrengths,
      scoreByCategory,
      interviewHistory,
      inProgressSession: inProgressSessions[0] || null,
      recentSessions: completedSessions.slice(0, 5),
    });
  } catch (err: any) {
    console.error("User dashboard API error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch candidate dashboard", details: err.message },
      { status: 500 }
    );
  }
}
