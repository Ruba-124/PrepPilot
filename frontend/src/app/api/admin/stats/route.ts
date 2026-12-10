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
      programsRes,
      learningPathsRes,
      enrollmentsRes,
      modulesRes,
      moduleProgressRes,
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
      supabase.from("programs").select("id, title, status"),
      supabase
        .from("learning_paths")
        .select("id, title, program_id, status"),
      supabase
        .from("program_enrollments")
        .select("id, user_id, program_id, status, created_at")
        .order("created_at", { ascending: false }),
      supabase.from("learning_modules").select("id, title, learning_path_id"),
      supabase
        .from("module_progress")
        .select("id, user_id, module_id, status, completed_at, updated_at, created_at")
        .order("updated_at", { ascending: false }),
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
    const programs = programsRes.data || [];
    const learningPaths = learningPathsRes.data || [];
    const enrollments = enrollmentsRes.data || [];
    const modules = modulesRes.data || [];
    const moduleProgress = moduleProgressRes.data || [];
    const resumeAnalyses = resumeAnalysesRes.data || [];
    const auditLogs = auditLogsRes.data || [];

    const profileMap = new Map(profiles.map((p) => [p.id, p]));
    const programMap = new Map(programs.map((p) => [p.id, p]));
    const moduleMap = new Map(modules.map((m) => [m.id, m]));
    const pathToProgramMap = new Map(learningPaths.map((lp) => [lp.id, lp.program_id]));

    const totalUsers = profiles.length;
    const adminCount = profiles.filter((p) => p.role === "admin").length;
    const userCount = profiles.filter((p) => p.role === "user").length;

    // Real 30-day active users: signed up OR interacted with interviews, enrolments, modules, or resume analyzer
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const activeUserIds = new Set<string>();
    profiles.forEach((p) => {
      if (p.created_at && p.created_at >= thirtyDaysAgo) activeUserIds.add(p.id);
    });
    sessions.forEach((s) => {
      const ts = s.completed_at || s.created_at;
      if (s.user_id && ts && ts >= thirtyDaysAgo) activeUserIds.add(s.user_id);
    });
    enrollments.forEach((e) => {
      if (e.user_id && e.created_at && e.created_at >= thirtyDaysAgo) activeUserIds.add(e.user_id);
    });
    moduleProgress.forEach((mp) => {
      const ts = mp.completed_at || mp.updated_at || mp.created_at;
      if (mp.user_id && ts && ts >= thirtyDaysAgo) activeUserIds.add(mp.user_id);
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

    // Programs, Learning Paths, Enrolments & Module Progress stats
    const totalPrograms = programs.length;
    const activePrograms = programs.filter((p) => p.status === "active").length;
    const totalLearningPaths = learningPaths.length;
    const totalEnrollments = enrollments.length;

    // Calculate real module completion rate across enrolled users' modules
    const modulesPerProgram = new Map<string, number>();
    modules.forEach((m) => {
      const progId = pathToProgramMap.get(m.learning_path_id);
      if (progId) {
        modulesPerProgram.set(progId, (modulesPerProgram.get(progId) || 0) + 1);
      }
    });

    let totalExpectedModuleCompletions = 0;
    enrollments.forEach((enr) => {
      totalExpectedModuleCompletions += modulesPerProgram.get(enr.program_id) || 0;
    });

    const completedModulesCount = moduleProgress.filter((mp) => mp.status === "completed").length;
    const learningCompletionRate =
      totalExpectedModuleCompletions > 0
        ? Math.min(100, Math.round((completedModulesCount / totalExpectedModuleCompletions) * 100))
        : 0;

    // Unified Completion Rate: considers interviews when present, plus learning progress when enrolled
    const avgCompletionRate =
      totalAssessments > 0 && totalExpectedModuleCompletions > 0
        ? Math.round((interviewCompletionRate + learningCompletionRate) / 2)
        : totalAssessments > 0
        ? interviewCompletionRate
        : learningCompletionRate;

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
      type: "session" | "enrollment" | "module" | "resume" | "user" | "admin";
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

    enrollments.slice(0, 6).forEach((enr) => {
      const studentName = profileMap.get(enr.user_id)?.full_name || "Learner";
      const progTitle = programMap.get(enr.program_id)?.title || "Programme";
      const ts = new Date(enr.created_at).getTime() || 0;
      activityEntries.push({
        id: `enr-${enr.id}`,
        text: `${studentName} enrolled in ${progTitle}`,
        timeAgo: formatTimeAgo(enr.created_at),
        timestampMs: ts,
        type: "enrollment",
      });
    });

    moduleProgress
      .filter((mp) => mp.status === "completed")
      .slice(0, 6)
      .forEach((mp) => {
        const studentName = profileMap.get(mp.user_id)?.full_name || "Learner";
        const modTitle = moduleMap.get(mp.module_id)?.title || "Learning Module";
        const dateStr = mp.completed_at || mp.updated_at || mp.created_at;
        const ts = new Date(dateStr).getTime() || 0;
        activityEntries.push({
          id: `mod-${mp.id}`,
          text: `${studentName} completed module: ${modTitle}`,
          timeAgo: formatTimeAgo(dateStr),
          timestampMs: ts,
          type: "module",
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
          totalPrograms,
          activePrograms,
          totalLearningPaths,
          totalAssessments,
          completedAssessments: completedSessions.length,
          interviewCompletionRate,
          totalEnrollments,
          completedModules: completedModulesCount,
          totalExpectedModuleCompletions,
          learningCompletionRate,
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
