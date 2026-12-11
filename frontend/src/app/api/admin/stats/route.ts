import { NextResponse } from "next/server";
import { requireAdminUser, getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

function capitalizeName(name?: string | null): string {
  const cleaned = (name || "").trim();
  if (!cleaned) return "Learner";
  return cleaned
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function normalizeTrackLabel(raw?: string | null): string {
  const clean = (raw || "").trim();
  if (!clean) return "General Track";
  const lower = clean.toLowerCase();
  if (lower.includes("full") && lower.includes("stack")) return "Full-Stack Engineer";
  if (lower.includes("front")) return "Frontend Engineer";
  if (lower.includes("back")) return "Backend Engineer";
  if (lower.includes("ai") || lower.includes("ml")) return "AI / ML Engineer";
  if (lower.includes("devops") || lower.includes("sre") || lower.includes("cloud")) {
    return "DevOps / Cloud";
  }
  if (lower.includes("system")) return "Systems Engineer";
  if (lower.includes("sde") || lower.includes("software")) return "Software Engineer";
  return clean;
}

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
      questionsRes,
      programsRes,
      enrollmentsRes,
      moduleProgressRes,
      learningModulesRes,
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
        .select(
          "id, user_id, file_name, target_role, ats_score, score_breakdown, missing_keywords, weaknesses, created_at"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("admin_audit_logs")
        .select("id, action, created_at, admin_user_id")
        .order("created_at", { ascending: false })
        .limit(12),
      supabase.from("questions").select("id, category, answers(score, created_at)"),
      supabase.from("programs").select("id, title, status").eq("status", "active"),
      supabase
        .from("program_enrollments")
        .select("id, user_id, program_id, progress, status, created_at")
        .order("created_at", { ascending: false }),
      supabase.from("module_progress").select("id, user_id, module_id, status, completion_date, updated_at"),
      supabase.from("learning_modules").select("id", { count: "exact", head: true }),
    ]);

    if (profilesRes.error) throw profilesRes.error;

    const profiles = profilesRes.data || [];
    const sessions = sessionsRes.data || [];
    const resumeAnalyses = resumeAnalysesRes.data || [];
    const auditLogs = auditLogsRes.data || [];
    const questions = questionsRes.error ? [] : questionsRes.data || [];
    const programs = programsRes.error ? [] : programsRes.data || [];
    const enrollments = enrollmentsRes.error ? [] : enrollmentsRes.data || [];
    const moduleProgressRows = moduleProgressRes.error ? [] : moduleProgressRes.data || [];
    const totalCurriculumModules = learningModulesRes.error ? 0 : learningModulesRes.count || 0;

    const profileMap = new Map(profiles.map((p) => [p.id, p]));
    const programMap = new Map(programs.map((p) => [p.id, p]));

    const totalUsers = profiles.length;
    const adminCount = profiles.filter((p) => p.role === "admin").length;
    const userCount = profiles.filter((p) => p.role === "user").length;

    // Real 30-day active users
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
    enrollments.forEach((enr) => {
      if (enr.user_id && enr.created_at && enr.created_at >= thirtyDaysAgo) {
        activeUserIds.add(enr.user_id);
      }
    });
    const activeUsers = activeUserIds.size;

    // Daily signups for last 30 days (legacy array preserved)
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

    // Structured Time-Series for 7D, 30D, All Time (signups, interviews, atsChecks)
    const toDayKey = (iso?: string | null) => {
      if (!iso) return null;
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return null;
      return d.toISOString().slice(0, 10);
    };

    const dailyBuckets: Record<
      string,
      { signups: number; interviews: number; atsChecks: number }
    > = {};
    const ensureBucket = (key: string) => {
      if (!dailyBuckets[key]) {
        dailyBuckets[key] = { signups: 0, interviews: 0, atsChecks: 0 };
      }
      return dailyBuckets[key];
    };

    profiles.forEach((p) => {
      const k = toDayKey(p.created_at);
      if (k) ensureBucket(k).signups += 1;
    });
    sessions.forEach((s) => {
      const k = toDayKey(s.created_at);
      if (k) ensureBucket(k).interviews += 1;
    });
    resumeAnalyses.forEach((ra) => {
      const k = toDayKey(ra.created_at);
      if (k) ensureBucket(k).atsChecks += 1;
    });

    const buildWindowSeries = (numDays: number) => {
      const todayUtc = new Date();
      todayUtc.setUTCHours(0, 0, 0, 0);
      const out: Array<{
        date: string;
        label: string;
        signups: number;
        interviews: number;
        atsChecks: number;
      }> = [];
      for (let offset = numDays - 1; offset >= 0; offset--) {
        const d = new Date(todayUtc.getTime() - offset * 24 * 60 * 60 * 1000);
        const key = d.toISOString().slice(0, 10);
        const b = dailyBuckets[key] || { signups: 0, interviews: 0, atsChecks: 0 };
        out.push({
          date: key,
          label: d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            timeZone: "UTC",
          }),
          signups: b.signups,
          interviews: b.interviews,
          atsChecks: b.atsChecks,
        });
      }
      return out;
    };

    const days7 = buildWindowSeries(7);
    const days30 = buildWindowSeries(30);
    const allSortedKeys = Object.keys(dailyBuckets).sort();
    const allTime =
      allSortedKeys.length > 0
        ? allSortedKeys.map((key) => {
            const d = new Date(key + "T00:00:00Z");
            const b = dailyBuckets[key];
            return {
              date: key,
              label: d.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                timeZone: "UTC",
              }),
              signups: b.signups,
              interviews: b.interviews,
              atsChecks: b.atsChecks,
            };
          })
        : days30;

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

    // Target Tracks Breakdown (from candidate profiles + interview sessions)
    const trackCounts: Record<string, number> = {};
    profiles
      .filter((p) => p.role !== "admin" && p.target_role)
      .forEach((p) => {
        const label = normalizeTrackLabel(p.target_role);
        trackCounts[label] = (trackCounts[label] || 0) + 1;
      });
    sessions.forEach((s) => {
      if (s.role) {
        const label = normalizeTrackLabel(s.role);
        trackCounts[label] = (trackCounts[label] || 0) + 1;
      }
    });

    const sortedTracks = Object.entries(trackCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const targetTracksBreakdown =
      sortedTracks.length > 5
        ? [
            ...sortedTracks.slice(0, 5),
            {
              name: "Other",
              value: sortedTracks.slice(5).reduce((sum, item) => sum + item.value, 0),
            },
          ]
        : sortedTracks;

    // Interview Score vs Resume ATS Score Comparison across Categories
    const categoryBuckets: Record<string, { total: number; count: number }> = {
      Technical: { total: 0, count: 0 },
      Behavioral: { total: 0, count: 0 },
      "Role-Specific": { total: 0, count: 0 },
    };

    questions.forEach((q: any) => {
      const catRaw = String(q.category || "technical").toLowerCase();
      let bucket = "Technical";
      if (/behavioral|hr|leadership/.test(catRaw)) bucket = "Behavioral";
      else if (/role|resume/.test(catRaw)) bucket = "Role-Specific";

      const ansList = Array.isArray(q.answers) ? q.answers : [];
      ansList.forEach((a: any) => {
        if (a.score != null) {
          categoryBuckets[bucket].total += Number(a.score);
          categoryBuckets[bucket].count += 1;
        }
      });
    });

    const avgBreakdownField = (field: string) => {
      const vals = resumeAnalyses
        .map((r: any) => r.score_breakdown?.[field])
        .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
      if (vals.length === 0) return avgAtsScore;
      return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    };

    const avgCategoryScore = (name: string) => {
      const b = categoryBuckets[name];
      return b && b.count > 0 ? Math.round(b.total / b.count) : 0;
    };

    const scoreComparisonByCategory = [
      {
        category: "Technical",
        interviewScore: avgCategoryScore("Technical"),
        atsScore: avgBreakdownField("technical_skills"),
      },
      {
        category: "Behavioral",
        interviewScore: avgCategoryScore("Behavioral"),
        atsScore: avgBreakdownField("experience_relevance"),
      },
      {
        category: "Role-Specific",
        interviewScore: avgCategoryScore("Role-Specific"),
        atsScore: avgBreakdownField("projects_relevance"),
      },
      {
        category: "ATS Match",
        interviewScore: avgPerformance,
        atsScore: avgBreakdownField("keywords_match"),
      },
    ];

    // Top Platform-Wide Resume Skill Gaps
    const skillGapCounts: Record<string, number> = {};
    resumeAnalyses.forEach((ra: any) => {
      const missing = ra.missing_keywords?.missing_keywords;
      if (Array.isArray(missing)) {
        missing.forEach((kw: string) => {
          const clean = String(kw || "").trim();
          if (clean) {
            skillGapCounts[clean] = (skillGapCounts[clean] || 0) + 1;
          }
        });
      }
    });

    const topResumeSkillGaps = Object.entries(skillGapCounts)
      .map(([skill, count]) => ({
        skill,
        count,
        pct:
          totalResumeAnalyses > 0
            ? Math.min(100, Math.round((count / totalResumeAnalyses) * 100))
            : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    // Learning Programmes & Syllabus Adoption
    const enrollmentCountByProgram: Record<string, number> = {};
    enrollments.forEach((e: any) => {
      if (e.program_id) {
        enrollmentCountByProgram[e.program_id] =
          (enrollmentCountByProgram[e.program_id] || 0) + 1;
      }
    });

    let mostPopularCourse: { title: string; enrollments: number } | null = null;
    const topEnrEntry = Object.entries(enrollmentCountByProgram).sort((a, b) => b[1] - a[1])[0];
    if (topEnrEntry) {
      const prog = programMap.get(topEnrEntry[0]);
      mostPopularCourse = {
        title: prog?.title || "PrepPilot Core Curriculum",
        enrollments: topEnrEntry[1],
      };
    } else if (programs.length > 0) {
      mostPopularCourse = {
        title: programs[0].title,
        enrollments: 0,
      };
    }

    const totalTopicsCompleted = moduleProgressRows.filter(
      (mp: any) => mp.status === "completed"
    ).length;

    const learningAdoption = {
      totalEnrollments: enrollments.length,
      totalTopicsCompleted,
      totalCurriculumModules,
      activeCoursesCount: programs.length,
      mostPopularCourse,
    };

    // Chronological Recent Platform Activity uniting admin + student dashboard actions
    const activityEntries: Array<{
      id: string;
      actorName: string;
      actorInitials: string;
      text: string;
      timeAgo: string;
      timestampMs: number;
      type: "session" | "resume" | "enrollment" | "user" | "admin";
    }> = [];

    const makeInitials = (name: string) =>
      name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "U";

    auditLogs.forEach((log) => {
      const adminProfile = profileMap.get(log.admin_user_id);
      const actorName = capitalizeName(adminProfile?.full_name || "Admin");
      const ts = new Date(log.created_at).getTime() || 0;
      activityEntries.push({
        id: `audit-${log.id}`,
        actorName,
        actorInitials: makeInitials(actorName),
        text: `${actorName}: ${String(log.action || "").replace(/_/g, " ")}`,
        timeAgo: formatTimeAgo(log.created_at),
        timestampMs: ts,
        type: "admin",
      });
    });

    profiles.slice(0, 8).forEach((p) => {
      const actorName = capitalizeName(p.full_name || "User");
      const ts = new Date(p.created_at).getTime() || 0;
      activityEntries.push({
        id: `prof-${p.id}`,
        actorName,
        actorInitials: makeInitials(actorName),
        text: `Account registered as ${p.role === "admin" ? "Administrator" : "Candidate"}`,
        timeAgo: formatTimeAgo(p.created_at),
        timestampMs: ts,
        type: "user",
      });
    });

    sessions.slice(0, 10).forEach((s) => {
      const actorName = capitalizeName(profileMap.get(s.user_id)?.full_name || "Learner");
      const dateStr = s.completed_at || s.created_at;
      const ts = new Date(dateStr).getTime() || 0;
      const scoreText = s.overall_score != null ? ` · ${Math.round(Number(s.overall_score))}%` : "";
      activityEntries.push({
        id: `sess-${s.id}`,
        actorName,
        actorInitials: makeInitials(actorName),
        text: `Mock interview (${s.role}): ${s.status}${scoreText}`,
        timeAgo: formatTimeAgo(dateStr),
        timestampMs: ts,
        type: "session",
      });
    });

    resumeAnalyses.slice(0, 10).forEach((ra) => {
      const actorName = capitalizeName(profileMap.get(ra.user_id)?.full_name || "Learner");
      const ts = new Date(ra.created_at).getTime() || 0;
      activityEntries.push({
        id: `ra-${ra.id}`,
        actorName,
        actorInitials: makeInitials(actorName),
        text: `ATS check for ${ra.target_role} (${ra.ats_score}%)`,
        timeAgo: formatTimeAgo(ra.created_at),
        timestampMs: ts,
        type: "resume",
      });
    });

    enrollments.slice(0, 10).forEach((enr: any) => {
      const actorName = capitalizeName(profileMap.get(enr.user_id)?.full_name || "Learner");
      const progTitle = programMap.get(enr.program_id)?.title || "PrepPilot Course";
      const ts = new Date(enr.created_at).getTime() || 0;
      activityEntries.push({
        id: `enr-${enr.id}`,
        actorName,
        actorInitials: makeInitials(actorName),
        text: `Enrolled in ${progTitle}`,
        timeAgo: formatTimeAgo(enr.created_at),
        timestampMs: ts,
        type: "enrollment",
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
          registrationsTimeSeries: {
            days7,
            days30,
            allTime,
          },
          targetTracksBreakdown,
          scoreComparisonByCategory,
          topResumeSkillGaps,
          learningAdoption,
          recentActivity: activityEntries
            .slice(0, 20)
            .map(({ id, actorName, actorInitials, text, timeAgo, type }) => ({
              id,
              actorName,
              actorInitials,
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
