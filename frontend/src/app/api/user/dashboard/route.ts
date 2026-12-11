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
          allAnswers.push({
            ...a,
            category: q.category || "Technical",
            questionPrompt: q.prompt || "",
          });
        });
      });
    });

    const questionsDone = allAnswers.length;
    const questionsHighScored = allAnswers.filter(
      (a) => a.score != null && Number(a.score) >= 75
    ).length;

    // 3. Aggregate Areas to Improve (Weaknesses)
    const weaknessMap: Record<string, { count: number; category: string }> = {};
    allAnswers.forEach((a) => {
      if (Array.isArray(a.weaknesses)) {
        a.weaknesses.forEach((w: string) => {
          const clean = w.trim();
          if (clean) {
            if (!weaknessMap[clean]) {
              weaknessMap[clean] = { count: 0, category: a.category || "Technical" };
            }
            weaknessMap[clean].count += 1;
          }
        });
      }
    });

    const areasToImprove = Object.entries(weaknessMap)
      .map(([text, info]) => ({ text, count: info.count, category: info.category }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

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
      .slice(0, 8);

    // 5. Aggregate Score by Category (exclude System Design and Resume Deep-Dive from bar list)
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

    // 5b. Derive 5-Axis Readiness Radar Metrics from real session evaluations
    const scoredAnswers = allAnswers.filter((a) => a.score != null);
    const avgFromBucket = (items: any[]) =>
      items.length > 0
        ? Math.round(items.reduce((sum, item) => sum + Number(item.score || 0), 0) / items.length)
        : 0;

    const techAnswers = scoredAnswers.filter((a) =>
      /^(technical|general)$/i.test(String(a.category || "").trim())
    );
    const behavioralAnswers = scoredAnswers.filter((a) =>
      /behavioral|hr|leadership/i.test(String(a.category || ""))
    );
    const roleSpecificAnswers = scoredAnswers.filter((a) =>
      /role[\s-]?specific|resume[\s-]?deep[\s-]?dive/i.test(String(a.category || ""))
    );

    const clampScore = (v: number) => Math.max(0, Math.min(100, Math.round(v)));

    const computeSignalAdjustedScore = (
      answersList: any[],
      posRegex: RegExp,
      negRegex: RegExp
    ) => {
      if (answersList.length === 0) return { score: 0, count: 0 };
      let total = 0;
      answersList.forEach((a) => {
        let s = Number(a.score || 0);
        const posHits = [
          ...(Array.isArray(a.strengths) ? a.strengths : []),
          a.feedback || "",
        ]
          .join(" ")
          .match(posRegex);
        const negHits = [
          ...(Array.isArray(a.weaknesses) ? a.weaknesses : []),
        ]
          .join(" ")
          .match(negRegex);
        if (posHits) s += 4;
        if (negHits) s -= 6;
        total += clampScore(s);
      });
      return { score: Math.round(total / answersList.length), count: answersList.length };
    };

    const commEval = computeSignalAdjustedScore(
      scoredAnswers,
      /clarity|clear|articulate|concise|structur|star|communicat|well-explained|example/i,
      /unclear|vague|rambling|concise|structure|incomplete|brief|lacks example/i
    );

    const problemSolvingPool = scoredAnswers.filter((a) =>
      /technical|role[\s-]?specific|system[\s-]?design/i.test(String(a.category || ""))
    );
    const problemEval = computeSignalAdjustedScore(
      problemSolvingPool.length > 0 ? problemSolvingPool : scoredAnswers,
      /trade-?off|edge case|root cause|scalab|optimiz|architecture|debug|complex|security/i,
      /edge case|trade-?off|depth|detail|miss|pooling|concurrency|complexity/i
    );

    const radarMetrics = [
      { axis: "Technical", score: avgFromBucket(techAnswers), sampleCount: techAnswers.length },
      { axis: "Behavioral", score: avgFromBucket(behavioralAnswers), sampleCount: behavioralAnswers.length },
      { axis: "Role-Specific", score: avgFromBucket(roleSpecificAnswers), sampleCount: roleSpecificAnswers.length },
      { axis: "Communication", score: commEval.score, sampleCount: commEval.count },
      { axis: "Problem Solving", score: problemEval.score, sampleCount: problemEval.count },
    ];

    // 5c. Chronological Score Progression (completed sessions sorted oldest -> newest)
    const chronologicalCompleted = [...completedSessions]
      .filter((s) => s.overall_score != null)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    const scoreProgression = chronologicalCompleted.map((s) => {
      const qs = s.questions || [];
      const ansCount = qs.reduce(
        (sum: number, q: any) => sum + (Array.isArray(q.answers) ? q.answers.length : 0),
        0
      );
      return {
        sessionId: s.id,
        date: s.created_at,
        dateLabel: new Date(s.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        role: s.role || "Technical Candidate",
        domain: s.domain || "General",
        score: Math.round(Number(s.overall_score)),
        questionsCount: ansCount,
      };
    });

    const latestCompletedScore =
      scoreProgression.length > 0 ? scoreProgression[scoreProgression.length - 1].score : null;
    const prevCompletedScore =
      scoreProgression.length > 1 ? scoreProgression[scoreProgression.length - 2].score : null;
    const scoreDelta =
      latestCompletedScore !== null && prevCompletedScore !== null
        ? latestCompletedScore - prevCompletedScore
        : null;

    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const interviewsThisWeek = completedSessions.filter(
      (s) => new Date(s.created_at).getTime() >= sevenDaysAgo
    ).length;

    // 5d. Fetch Latest Resume ATS Analysis from Supabase public.resume_analyses
    let latestResumeAnalysis: {
      id: string;
      fileName: string;
      targetRole: string;
      atsScore: number;
      scoreBreakdown: Record<string, any>;
      createdAt: string;
    } | null = null;
    let resumeActivityDates: string[] = [];

    if (supabase) {
      try {
        const { data: resumeRows } = await supabase
          .from("resume_analyses")
          .select("id, file_name, target_role, ats_score, score_breakdown, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(20);

        if (resumeRows && resumeRows.length > 0) {
          const latest = resumeRows[0];
          latestResumeAnalysis = {
            id: latest.id,
            fileName: latest.file_name,
            targetRole: latest.target_role,
            atsScore: Number(latest.ats_score),
            scoreBreakdown: latest.score_breakdown || {},
            createdAt: latest.created_at,
          };
          resumeActivityDates = resumeRows
            .map((r: any) => r.created_at)
            .filter(Boolean);
        }
      } catch (resumeErr) {
        console.warn("Dashboard resume_analyses lookup skipped:", resumeErr);
      }
    }

    // 5e. Fetch Learning Module Progress (module_progress / user_module_progress)
    let learningProgress = {
      totalModules: 0,
      completedModules: 0,
      inProgressModules: 0,
      completionPercentage: 0,
      source: "none" as "supabase" | "none",
    };
    let moduleActivityDates: string[] = [];

    if (supabase) {
      try {
        const { count: totalModCount } = await supabase
          .from("learning_modules")
          .select("id", { count: "exact", head: true });

        let progressRows: any[] = [];
        const { data: mpRows, error: mpErr } = await supabase
          .from("module_progress")
          .select("module_id, status, completion_date, updated_at")
          .eq("user_id", userId);

        if (!mpErr && mpRows) {
          progressRows = mpRows;
        } else {
          const { data: umpRows, error: umpErr } = await supabase
            .from("user_module_progress")
            .select("module_id, status, completion_date, updated_at")
            .eq("user_id", userId);
          if (!umpErr && umpRows) {
            progressRows = umpRows;
          }
        }

        const totalMods = totalModCount || 0;
        const completedCount = progressRows.filter((r) => r.status === "completed").length;
        const inProgressCount = progressRows.filter((r) => r.status === "in_progress").length;

        if (progressRows.length > 0 || totalMods > 0) {
          learningProgress = {
            totalModules: totalMods,
            completedModules: completedCount,
            inProgressModules: inProgressCount,
            completionPercentage:
              totalMods > 0 ? Math.round((completedCount / totalMods) * 100) : 0,
            source: progressRows.length > 0 ? "supabase" : "none",
          };
          moduleActivityDates = progressRows
            .map((r) => r.completion_date || r.updated_at)
            .filter(Boolean);
        }
      } catch (modErr) {
        console.warn("Dashboard module progress lookup skipped:", modErr);
      }
    }

    // 5f. Build 56-Day Activity Heatmap & Practice Streak from real timestamps
    const toDayKey = (isoOrDate: string | Date) => {
      const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
      if (Number.isNaN(d.getTime())) return null;
      return d.toISOString().slice(0, 10);
    };

    const activityCountByDay: Record<string, number> = {};
    const recordActivity = (iso?: string | null) => {
      if (!iso) return;
      const key = toDayKey(iso);
      if (key) {
        activityCountByDay[key] = (activityCountByDay[key] || 0) + 1;
      }
    };

    visibleSessions.forEach((s) => recordActivity(s.created_at));
    allAnswers.forEach((a) => recordActivity(a.created_at));
    resumeActivityDates.forEach((d) => recordActivity(d));
    moduleActivityDates.forEach((d) => recordActivity(d));

    const HEATMAP_DAYS = 56; // 8 weeks
    const todayUtc = new Date();
    todayUtc.setUTCHours(0, 0, 0, 0);

    const activityHeatmap: Array<{
      date: string;
      label: string;
      count: number;
    }> = [];

    for (let offset = HEATMAP_DAYS - 1; offset >= 0; offset--) {
      const d = new Date(todayUtc.getTime() - offset * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      activityHeatmap.push({
        date: key,
        label: d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        }),
        count: activityCountByDay[key] || 0,
      });
    }

    // Compute current streak (consecutive active days ending today or yesterday)
    let currentStreak = 0;
    const todayKey = todayUtc.toISOString().slice(0, 10);
    const yesterdayKey = new Date(todayUtc.getTime() - 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    let cursorMs =
      (activityCountByDay[todayKey] || 0) > 0
        ? todayUtc.getTime()
        : (activityCountByDay[yesterdayKey] || 0) > 0
        ? todayUtc.getTime() - 24 * 60 * 60 * 1000
        : -1;

    while (cursorMs > 0) {
      const k = new Date(cursorMs).toISOString().slice(0, 10);
      if ((activityCountByDay[k] || 0) > 0) {
        currentStreak += 1;
        cursorMs -= 24 * 60 * 60 * 1000;
      } else {
        break;
      }
    }

    const activeDaysLast56 = activityHeatmap.filter((d) => d.count > 0).length;

    // 6. Map Interview History (including question-by-question feedback for slide-over drawer)
    const interviewHistory = visibleSessions.map((s) => {
      const sQuestions = [...(s.questions || [])].sort(
        (a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0)
      );
      const sAnswers = sQuestions.flatMap((q: any) => q.answers || []);
      const highScored = sAnswers.filter((a: any) => a.score != null && Number(a.score) >= 75).length;

      const detailedQuestions = sQuestions.map((q: any) => {
        const ans = Array.isArray(q.answers) && q.answers.length > 0 ? q.answers[0] : null;
        return {
          id: q.id,
          orderIndex: q.order_index ?? 0,
          prompt: q.prompt,
          category: q.category || "technical",
          answer: ans
            ? {
                id: ans.id,
                answerText: ans.answer_text || "",
                score: ans.score != null ? Math.round(Number(ans.score)) : null,
                strengths: Array.isArray(ans.strengths) ? ans.strengths : [],
                weaknesses: Array.isArray(ans.weaknesses) ? ans.weaknesses : [],
                feedback: ans.feedback || "",
                modelAnswer: ans.model_answer || "",
                followUpTip: ans.follow_up_tip || "",
              }
            : null,
        };
      });

      return {
        id: s.id,
        role: s.role || "Technical Candidate",
        domain: s.domain || "General",
        status: s.status,
        createdAt: s.created_at,
        completedAt: s.completed_at || null,
        questionsAnswered: sAnswers.length,
        totalQuestions: sQuestions.length,
        highScoreQuestions: highScored,
        overallScore: s.overall_score != null ? Math.round(Number(s.overall_score)) : null,
        questions: detailedQuestions,
      };
    });

    const chronologicalVisible = [...visibleSessions].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    const kpiSparklines = {
      scoresTrend: scoreProgression.slice(-8).map((p) => p.score),
      questionsTrend: chronologicalVisible.slice(-8).map((s) => getSessionAnswerCount(s)),
    };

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
        scoreDelta,
        interviewsThisWeek,
        currentStreak,
        activeDaysLast56,
      },
      areasToImprove,
      topStrengths,
      scoreByCategory,
      radarMetrics,
      scoreProgression,
      activityHeatmap,
      latestResumeAnalysis,
      learningProgress,
      kpiSparklines,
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
