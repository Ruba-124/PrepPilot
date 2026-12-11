import { NextRequest, NextResponse } from "next/server";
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

    const [profilesRes, sessionsRes, resumeAnalysesRes, questionsRes] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, role, created_at")
          .gte("created_at", startDate),
        supabase
          .from("sessions")
          .select("id, user_id, role, status, overall_score, created_at")
          .gte("created_at", startDate),
        supabase
          .from("resume_analyses")
          .select("id, user_id, ats_score, created_at")
          .gte("created_at", startDate),
        supabase
          .from("questions")
          .select("id, category, session_id, created_at, answers(score, strengths, weaknesses, feedback, created_at)")
          .gte("created_at", startDate),
      ]);

    const profiles = profilesRes.data || [];
    const sessions = sessionsRes.data || [];
    const resumeAnalyses = resumeAnalysesRes.data || [];
    const questions = questionsRes.error ? [] : questionsRes.data || [];

    const profileMap = new Map(profiles.map((p) => [p.id, p]));

    const totalRegs = profiles.length;
    const adminCount = profiles.filter((p) => p.role === "admin").length;
    const userCount = profiles.filter((p) => p.role === "user").length || Math.max(0, totalRegs - adminCount);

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

    // 4-period growth trend (kept for compatibility)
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

    // Time-series for Multi-Metric Performance vs. Volume Composed Chart
    const bucketCount = range === "7d" ? 7 : range === "30d" ? 10 : range === "90d" ? 12 : 12;
    const effectiveStartMs =
      range === "all" && sessions.length > 0
        ? Math.min(
            ...sessions.map((s) => new Date(s.created_at).getTime()),
            ...profiles.map((p) => new Date(p.created_at).getTime()),
            nowMs - 30 * 24 * 60 * 60 * 1000
          )
        : startMs;
    const spanMs = Math.max(1, nowMs - effectiveStartMs);
    const stepMs = spanMs / bucketCount;

    const performanceTimeSeries = Array.from({ length: bucketCount }, (_, idx) => {
      const bStart = effectiveStartMs + idx * stepMs;
      const bEnd = idx === bucketCount - 1 ? nowMs + 1000 : effectiveStartMs + (idx + 1) * stepMs;
      const midDate = new Date((bStart + Math.min(bEnd, nowMs)) / 2);

      const bucketSessions = sessions.filter((s) => {
        const t = new Date(s.created_at).getTime();
        return t >= bStart && t < bEnd;
      });
      const bucketScores = bucketSessions
        .filter((s) => s.status === "completed" && s.overall_score != null)
        .map((s) => Number(s.overall_score));

      const bucketAts = resumeAnalyses.filter((r) => {
        const t = new Date(r.created_at).getTime();
        return t >= bStart && t < bEnd;
      });

      const avgInterview =
        bucketScores.length > 0
          ? Math.round(bucketScores.reduce((a, b) => a + b, 0) / bucketScores.length)
          : null;
      const avgAts =
        bucketAts.length > 0
          ? Math.round(
              bucketAts.reduce((a, r) => a + Number(r.ats_score || 0), 0) / bucketAts.length
            )
          : null;

      return {
        label: midDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        interviewsCount: bucketSessions.length,
        avgInterviewScore: avgInterview,
        avgAtsScore: avgAts,
      };
    });

    // Score Band Distribution (Excellent >= 85, Good 70-84, Average 50-69, Needs Focus < 50)
    const scoreDistribution = {
      excellent: validScores.filter((sc) => sc >= 85).length,
      good: validScores.filter((sc) => sc >= 70 && sc < 85).length,
      average: validScores.filter((sc) => sc >= 50 && sc < 70).length,
      needsImprovement: validScores.filter((sc) => sc < 50).length,
    };

    const avgAtsScore =
      resumeAnalyses.length > 0
        ? Math.round(
            resumeAnalyses.reduce((sum, r) => sum + Number(r.ats_score || 0), 0) /
              resumeAnalyses.length
          )
        : 0;

    // 5-Axis Cohort Skill & Competency Radar Benchmark
    const allEvalAnswers: Array<{
      category: string;
      score: number;
      strengths: string[];
      weaknesses: string[];
      feedback: string;
    }> = [];

    questions.forEach((q: any) => {
      const ansList = Array.isArray(q.answers) ? q.answers : [];
      ansList.forEach((a: any) => {
        if (a.score != null) {
          allEvalAnswers.push({
            category: String(q.category || "technical"),
            score: Number(a.score),
            strengths: Array.isArray(a.strengths) ? a.strengths : [],
            weaknesses: Array.isArray(a.weaknesses) ? a.weaknesses : [],
            feedback: a.feedback || "",
          });
        }
      });
    });

    const avgOf = (list: typeof allEvalAnswers) =>
      list.length > 0
        ? Math.round(list.reduce((sum, item) => sum + item.score, 0) / list.length)
        : 0;

    const techPool = allEvalAnswers.filter((a) =>
      /^(technical|general)$/i.test(a.category.trim())
    );
    const behavioralPool = allEvalAnswers.filter((a) =>
      /behavioral|hr|leadership/i.test(a.category)
    );
    const roleSpecificPool = allEvalAnswers.filter((a) =>
      /role[\s-]?specific|resume[\s-]?deep[\s-]?dive/i.test(a.category)
    );
    const systemDesignPool = allEvalAnswers.filter((a) =>
      /system[\s-]?design|architecture/i.test(a.category)
    );

    const commScores = allEvalAnswers.map((a) => {
      let s = a.score;
      const pos = [...a.strengths, a.feedback]
        .join(" ")
        .match(/clarity|clear|articulate|concise|structur|star|communicat/i);
      const neg = a.weaknesses
        .join(" ")
        .match(/unclear|vague|rambling|concise|structure|incomplete/i);
      if (pos) s += 4;
      if (neg) s -= 6;
      return Math.max(0, Math.min(100, Math.round(s)));
    });

    const commAvg =
      commScores.length > 0
        ? Math.round(commScores.reduce((a, b) => a + b, 0) / commScores.length)
        : 0;

    const competencyRadar = [
      { axis: "Technical", score: avgOf(techPool), sampleCount: techPool.length },
      { axis: "Behavioral", score: avgOf(behavioralPool), sampleCount: behavioralPool.length },
      {
        axis: "Role-Specific",
        score: avgOf(roleSpecificPool),
        sampleCount: roleSpecificPool.length,
      },
      { axis: "Communication", score: commAvg, sampleCount: commScores.length },
      {
        axis: "System Design",
        score: systemDesignPool.length > 0 ? avgOf(systemDesignPool) : avgOf(techPool),
        sampleCount: systemDesignPool.length,
      },
    ];

    // Candidate Conversion Funnel (Signups -> Resume Uploaded -> Mock Interview Taken -> Passed >= 70%)
    const candidateIds = new Set(
      profiles.filter((p) => p.role !== "admin").map((p) => p.id)
    );
    const resumeUserIds = new Set(resumeAnalyses.map((r) => r.user_id).filter(Boolean));
    const interviewUserIds = new Set(sessions.map((s) => s.user_id).filter(Boolean));
    const passedUserIds = new Set(
      completedSessions
        .filter((s) => s.overall_score != null && Number(s.overall_score) >= 70)
        .map((s) => s.user_id)
        .filter(Boolean)
    );

    const conversionFunnel = [
      { stage: "Signups", count: candidateIds.size || userCount },
      { stage: "Resume Uploaded", count: resumeUserIds.size },
      { stage: "Mock Interview Taken", count: interviewUserIds.size },
      { stage: "Passed (≥ 70%)", count: passedUserIds.size },
    ];

    // ATS Score vs. Interview Score Correlation Points (per user who has both)
    const latestAtsByUser = new Map<string, number>();
    resumeAnalyses.forEach((ra) => {
      if (ra.user_id && !latestAtsByUser.has(ra.user_id)) {
        latestAtsByUser.set(ra.user_id, Number(ra.ats_score || 0));
      }
    });

    const interviewScoresByUser = new Map<string, { sum: number; count: number; role: string }>();
    completedSessions.forEach((s) => {
      if (!s.user_id || s.overall_score == null) return;
      const cur = interviewScoresByUser.get(s.user_id) || {
        sum: 0,
        count: 0,
        role: s.role || "Candidate",
      };
      cur.sum += Number(s.overall_score);
      cur.count += 1;
      interviewScoresByUser.set(s.user_id, cur);
    });

    const atsVsInterviewScatter: Array<{
      candidateName: string;
      atsScore: number;
      interviewScore: number;
      role: string;
    }> = [];

    latestAtsByUser.forEach((atsScore, uid) => {
      const iv = interviewScoresByUser.get(uid);
      if (iv && iv.count > 0) {
        atsVsInterviewScatter.push({
          candidateName: capitalizeName(profileMap.get(uid)?.full_name || "Learner"),
          atsScore: Math.round(atsScore),
          interviewScore: Math.round(iv.sum / iv.count),
          role: iv.role,
        });
      }
    });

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
          totalResumeAnalyses: resumeAnalyses.length,
          avgAtsScore,
          roleDistribution: {
            users: userCount,
            admins: adminCount,
          },
          growthTrend,
          performanceTimeSeries,
          scoreDistribution,
          competencyRadar,
          conversionFunnel,
          atsVsInterviewScatter,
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
