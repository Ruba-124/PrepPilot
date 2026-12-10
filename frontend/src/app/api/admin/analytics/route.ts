import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser, getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.statusCode });
  }

  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "30d";

    let days = 30;
    if (range === "7d") days = 7;
    if (range === "90d") days = 90;
    if (range === "1y") days = 365;
    if (range === "all") days = 365 * 5;

    const nowMs = Date.now();
    const startMs = nowMs - days * 24 * 60 * 60 * 1000;
    const startDate = new Date(startMs).toISOString();

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    const [profilesRes, sessionsRes, enrollmentsRes, moduleProgressRes, resumeAnalysesRes] =
      await Promise.all([
        supabase.from("profiles").select("id, role, created_at").gte("created_at", startDate),
        supabase
          .from("sessions")
          .select("id, status, overall_score, created_at")
          .gte("created_at", startDate),
        supabase.from("program_enrollments").select("id, created_at").gte("created_at", startDate),
        supabase
          .from("module_progress")
          .select("id, status, completed_at, updated_at, created_at")
          .gte("updated_at", startDate),
        supabase
          .from("resume_analyses")
          .select("id, ats_score, created_at")
          .gte("created_at", startDate),
      ]);

    const profiles = profilesRes.data || [];
    const sessions = sessionsRes.data || [];
    const enrollments = enrollmentsRes.data || [];
    const moduleProgress = moduleProgressRes.data || [];
    const resumeAnalyses = resumeAnalysesRes.data || [];

    const totalRegs = profiles.length;
    const adminCount = profiles.filter((p) => p.role === "admin").length;
    const userCount = profiles.filter((p) => p.role === "user").length || totalRegs - adminCount;

    const totalSessions = sessions.length;
    const completedSessions = sessions.filter((s) => s.status === "completed");
    const validScores = completedSessions
      .map((s) => (s.overall_score != null ? Number(s.overall_score) : null))
      .filter((sc): sc is number => sc !== null);

    const avgScore =
      validScores.length > 0
        ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length)
        : 0;

    const passRate =
      validScores.length > 0
        ? Math.round((validScores.filter((sc) => sc >= 70).length / validScores.length) * 100)
        : 0;

    // Real 4-period growth trend computed directly from database timestamps
    const bucketWidth = Math.max(1, (nowMs - startMs) / 4);
    const growthTrend = [0, 1, 2, 3].map((idx) => {
      const bStart = startMs + idx * bucketWidth;
      const bEnd = idx === 3 ? nowMs + 1000 : startMs + (idx + 1) * bucketWidth;
      const uCount = profiles.filter((p) => {
        const t = new Date(p.created_at).getTime();
        return t >= bStart && t < bEnd;
      }).length;
      const sCount = sessions.filter((s) => {
        const t = new Date(s.created_at).getTime();
        return t >= bStart && t < bEnd;
      }).length;
      return {
        date: `Period ${idx + 1}`,
        users: uCount,
        sessions: sCount,
      };
    });

    const scoreDistribution = {
      excellent: validScores.filter((sc) => sc >= 85).length,
      good: validScores.filter((sc) => sc >= 70 && sc < 85).length,
      average: validScores.filter((sc) => sc >= 60 && sc < 70).length,
      needsImprovement: validScores.filter((sc) => sc < 60).length,
    };

    const completedModulesCount = moduleProgress.filter((mp) => mp.status === "completed").length;
    const avgAtsScore =
      resumeAnalyses.length > 0
        ? Math.round(
            resumeAnalyses.reduce((sum, r) => sum + Number(r.ats_score || 0), 0) /
              resumeAnalyses.length
          )
        : 0;

    return NextResponse.json(
      {
        success: true,
        range,
        analytics: {
          totalRegistrations: totalRegs,
          totalSessions,
          completedSessions: completedSessions.length,
          avgScore,
          passRate,
          totalEnrollments: enrollments.length,
          completedModules: completedModulesCount,
          totalResumeAnalyses: resumeAnalyses.length,
          avgAtsScore,
          roleDistribution: {
            users: userCount,
            admins: adminCount,
          },
          growthTrend,
          scoreDistribution,
        },
      },
      {
        headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
      }
    );
  } catch (err: any) {
    console.error("Admin analytics API error:", err);
    return NextResponse.json(
      { error: "Failed to fetch analytics", details: err.message },
      { status: 500 }
    );
  }
}
