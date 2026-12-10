import { NextResponse } from "next/server";
import { requireAdminUser, getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.statusCode });
  }

  try {
    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    const [
      profilesRes,
      sessionsRes,
      resumeAnalysesRes,
      auditLogsRes,
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, target_role, role, created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("sessions")
        .select("id, role, domain, status, overall_score, created_at, completed_at, user_id")
        .order("created_at", { ascending: false }),
      supabase
        .from("resume_analyses")
        .select("id, user_id, file_name, target_role, ats_score, created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("admin_audit_logs")
        .select("id, action, created_at, admin_user_id")
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

    if (profilesRes.error) throw profilesRes.error;

    const profiles = profilesRes.data || [];
    const sessions = sessionsRes.data || [];
    const resumeAnalyses = resumeAnalysesRes.data || [];
    const auditLogs = auditLogsRes.data || [];

    const profileMap = new Map(profiles.map((p) => [p.id, p]));

    const totalUsers = profiles.length;
    const adminCount = profiles.filter((p) => p.role === "admin").length;
    const userCount = profiles.filter((p) => p.role === "user").length;

    // Real 30-day active users: signed up OR interacted with interviews or resume analyzer
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const activeUserIds = new Set<string>();
    profiles.forEach((p) => {
      if (p.created_at && p.created_at >= thirtyDaysAgo) activeUserIds.add(p.id);
    });
    sessions.forEach((s) => {
      const ts = s.completed_at || s.created_at;
      if (s.user_id && ts && ts >= thirtyDaysAgo) activeUserIds.add(s.user_id);
    });
    resumeAnalyses.forEach((ra) => {
      if (ra.user_id && ra.created_at && ra.created_at >= thirtyDaysAgo) activeUserIds.add(ra.user_id);
    });
    const activeUsers = activeUserIds.size;

    // Daily signups for last 30 days
    const dailyRegistrations: number[] = new Array(30).fill(0);
    const nowMs = Date.now();
    profiles.forEach((p) => {
      if (p.created_at) {
        const createdMs = new Date(p.created_at).getTime();
        const diffDays = Math.floor((nowMs - createdMs) / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays < 30) {
          dailyRegistrations[29 - diffDays] += 1;
        }
      }
    });

    // Sessions stats
    const totalAssessments = sessions.length;
    const completedSessions = sessions.filter((s) => s.status === "completed");
    const activeSessions = sessions.filter((s) => s.status === "in_progress").length;

    const interviewCompletionRate =
      totalAssessments > 0
        ? Math.round((completedSessions.length / totalAssessments) * 100)
        : 0;

    const validScores = completedSessions
      .map((s) => (s.overall_score != null ? Number(s.overall_score) : null))
      .filter((sc): sc is number => sc !== null);

    const avgPerformance =
      validScores.length > 0
        ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length)
        : 0;

    const atRiskUsers = validScores.filter((sc) => sc < 60).length;

    const avgCompletionRate = interviewCompletionRate;

    // Resume Analyzer stats
    const totalResumeAnalyses = resumeAnalyses.length;
    const avgAtsScore =
      totalResumeAnalyses > 0
        ? Math.round(
            resumeAnalyses.reduce((sum, r) => sum + Number(r.ats_score || 0), 0) /
              totalResumeAnalyses
          )
        : 0;

    // Chronological Recent Platform Activity uniting admin + student dashboard actions
    const activityEntries: Array<{
      id: string;
      text: string;
      timeAgo: string;
      timestampMs: number;
      type: "session" | "resume" | "user" | "admin";
    }> = [];

    auditLogs.forEach((log) => {
      const adminProfile = profileMap.get(log.admin_user_id);
      const name = adminProfile?.full_name || "Admin";
      const ts = new Date(log.created_at).getTime() || 0;
      activityEntries.push({
        id: `audit-${log.id}`,
        text: `${name}: ${String(log.action || "").replace(/_/g, " ")}`,
        timeAgo: formatTimeAgo(log.created_at),
        timestampMs: ts,
        type: "admin",
      });
    });

    profiles.slice(0, 5).forEach((p) => {
      const ts = new Date(p.created_at).getTime() || 0;
      activityEntries.push({
        id: `prof-${p.id}`,
        text: `Account registered: ${p.full_name || "User"} (${p.role})`,
        timeAgo: formatTimeAgo(p.created_at),
        timestampMs: ts,
        type: "user",
      });
    });

    sessions.slice(0, 6).forEach((s) => {
      const studentName = profileMap.get(s.user_id)?.full_name || "Learner";
      const dateStr = s.completed_at || s.created_at;
      const ts = new Date(dateStr).getTime() || 0;
      const scoreText = s.overall_score != null ? ` (${Math.round(Number(s.overall_score))}%)` : "";
      activityEntries.push({
        id: `sess-${s.id}`,
        text: `${studentName} · Mock interview (${s.role}): ${s.status}${scoreText}`,
        timeAgo: formatTimeAgo(dateStr),
        timestampMs: ts,
        type: "session",
      });
    });

    resumeAnalyses.slice(0, 6).forEach((ra) => {
      const studentName = profileMap.get(ra.user_id)?.full_name || "Learner";
      const ts = new Date(ra.created_at).getTime() || 0;
      activityEntries.push({
        id: `ra-${ra.id}`,
        text: `${studentName} checked ATS score for ${ra.target_role} (${ra.ats_score}%)`,
        timeAgo: formatTimeAgo(ra.created_at),
        timestampMs: ts,
        type: "resume",
      });
    });

    activityEntries.sort((a, b) => b.timestampMs - a.timestampMs);

    return NextResponse.json(
      {
        success: true,
        stats: {
          totalUsers,
          activeUsers,
          totalAssessments,
          completedAssessments: completedSessions.length,
          interviewCompletionRate,
          totalResumeAnalyses,
          avgAtsScore,
          avgCompletionRate,
          avgPerformance,
          activeSessions,
          atRiskUsers,
          roleDistribution: {
            user: userCount,
            admin: adminCount,
          },
          dailyRegistrations,
          recentActivity: activityEntries.slice(0, 9).map(({ id, text, timeAgo, type }) => ({
            id,
            text,
            timeAgo,
            type,
          })),
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (err: any) {
    console.error("Admin stats API error:", err);
    return NextResponse.json(
      { error: "Failed to fetch admin statistics", details: err.message },
      { status: 500 }
    );
  }
}

function formatTimeAgo(dateStr: string): string {
  if (!dateStr) return "recently";
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}
