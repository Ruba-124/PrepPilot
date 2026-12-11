"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { createSupabaseClient } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";
import {
  computeLearningSummary,
  loadLearningProgressMap,
} from "@/lib/hardcoded-learning";
import {
  ActivityHeatmapCard,
  KpiSparkline,
  ReadinessRadarAndBreakdown,
  ResumeAndLearningSnapshotCard,
  ScoreProgressionChart,
  getScoreTier,
} from "@/components/dashboard/AnalyticsCharts";
import { SessionDetailDrawer } from "@/components/dashboard/SessionDetailDrawer";
import {
  PageHeader,
  ScrollSection,
  SectionHeading,
  SmoothScrollShell,
  StaggerGrid,
  StaggerItem,
} from "@/components/MotionPrimitives";
import type {
  DashboardData,
  InterviewHistoryItem,
  LearningProgressSnapshot,
} from "@/components/dashboard/types";
import {
  FileSearch,
  Search,
  ArrowRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Clock,
  Flame,
  BarChart3,
  Trophy,
  MessageSquareCheck,
  Mic,
  TrendingUp,
  TrendingDown,
  X,
  Eye,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

type HistoryFilter = "all" | "completed" | "high_score";

function formatDisplayName(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return "Candidate";
  return cleaned
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export default function UserDashboardPage() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all");
  const [selectedSession, setSelectedSession] = useState<InterviewHistoryItem | null>(null);
  const [localLearning, setLocalLearning] = useState<LearningProgressSnapshot | null>(null);
  const [clientUser, setClientUser] = useState<string | null>(null);
  const [clientRole, setClientRole] = useState<string>("user");

  const [showAllWeaknesses, setShowAllWeaknesses] = useState(false);
  const [showAllStrengths, setShowAllStrengths] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/user/dashboard");
      const json = await res.json();
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok || !json.success) {
        setError(json.error || "Failed to load dashboard data.");
        return;
      }
      setData(json);
    } catch (err) {
      console.warn("Failed to fetch candidate dashboard:", err);
      setError("Network error loading dashboard. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    let resolvedUserId: string | undefined;
    try {
      const cc = document.cookie
        .split("; ")
        .find((row) => row.startsWith("cc_session=") || row.startsWith("mock_user_session="));
      if (cc) {
        const val = cc.slice(cc.indexOf("=") + 1);
        const parsed = JSON.parse(decodeURIComponent(val));
        if (parsed?.id) resolvedUserId = parsed.id;
        if (parsed?.role) setClientRole(String(parsed.role));
        if (parsed?.full_name && parsed.full_name !== "Candidate") {
          setClientUser(parsed.full_name);
        } else if (parsed?.user_metadata?.full_name && parsed.user_metadata.full_name !== "Candidate") {
          setClientUser(parsed.user_metadata.full_name);
        }
      }
    } catch {
      // ignore cookie parse error
    }

    try {
      const progressMap = loadLearningProgressMap(data?.user?.id || resolvedUserId);
      const summary = computeLearningSummary(progressMap);
      setLocalLearning({
        totalModules: summary.stats.totalModules,
        completedModules: summary.stats.completedModules,
        inProgressModules: 0,
        completionPercentage: summary.stats.overallProgress,
        source: summary.stats.completedModules > 0 ? "local" : "none",
      });
    } catch {
      // ignore localStorage read errors
    }
  }, [data?.user?.id]);

  async function handleSignOut() {
    try {
      await fetch("/api/auth/signout", { method: "POST" });
    } catch (e) {
      console.warn("Signout fetch warning:", e);
    }
    const supabase = createSupabaseClient();
    await supabase.auth.signOut();
    router.push("/role-selection");
  }

  const rawName =
    data?.user?.fullName && data.user.fullName !== "Candidate"
      ? data.user.fullName
      : clientUser || data?.user?.fullName || "Candidate";
  const fullName = formatDisplayName(rawName);
  const userRole = data?.user?.role || clientRole || "user";

  const initials =
    fullName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "CN";

  const stats = data?.stats || {
    interviewsGiven: 0,
    avgScore: 0,
    peakScore: 0,
    questionsDone: 0,
    questionsHighScored: 0,
    certificates: 0,
    totalSessions: 0,
    scoreDelta: null,
    interviewsThisWeek: 0,
    currentStreak: 0,
    activeDaysLast56: 0,
  };

  const areasToImprove = data?.areasToImprove || [];
  const topStrengths = data?.topStrengths || [];
  const scoreByCategory = (data?.scoreByCategory || []).filter(
    (cat) => !/system[\s-]?design|resume[\s-]?deep[\s-]?dive/i.test(cat.name)
  );
  const radarMetrics = data?.radarMetrics || [
    { axis: "Technical", score: 0, sampleCount: 0 },
    { axis: "Behavioral", score: 0, sampleCount: 0 },
    { axis: "Role-Specific", score: 0, sampleCount: 0 },
    { axis: "Communication", score: 0, sampleCount: 0 },
    { axis: "Problem Solving", score: 0, sampleCount: 0 },
  ];
  const scoreProgression = data?.scoreProgression || [];
  const activityHeatmap = data?.activityHeatmap || [];
  const interviewHistory = data?.interviewHistory || [];
  const inProgressSession = data?.inProgressSession || null;
  const kpiSparklines = data?.kpiSparklines || { scoresTrend: [], questionsTrend: [] };

  const learningProgress: LearningProgressSnapshot = useMemo(() => {
    const remote = data?.learningProgress;
    if (remote && remote.source === "supabase" && remote.totalModules > 0) {
      return remote;
    }
    if (localLearning && localLearning.completedModules > 0) {
      return localLearning;
    }
    if (remote && remote.totalModules > 0) {
      return remote;
    }
    return (
      localLearning || {
        totalModules: 0,
        completedModules: 0,
        inProgressModules: 0,
        completionPercentage: 0,
        source: "none",
      }
    );
  }, [data?.learningProgress, localLearning]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredAreasToImprove = useMemo(() => {
    if (!normalizedQuery) return areasToImprove;
    return areasToImprove.filter(
      (item) =>
        item.text.toLowerCase().includes(normalizedQuery) ||
        (item.category || "").toLowerCase().includes(normalizedQuery)
    );
  }, [areasToImprove, normalizedQuery]);

  const filteredTopStrengths = useMemo(() => {
    if (!normalizedQuery) return topStrengths;
    return topStrengths.filter((item) =>
      item.text.toLowerCase().includes(normalizedQuery)
    );
  }, [topStrengths, normalizedQuery]);

  const visibleAreasToImprove = showAllWeaknesses
    ? filteredAreasToImprove
    : filteredAreasToImprove.slice(0, 4);

  const visibleTopStrengths = showAllStrengths
    ? filteredTopStrengths
    : filteredTopStrengths.slice(0, 4);

  const historyCounts = useMemo(() => {
    const searchMatched = !normalizedQuery
      ? interviewHistory
      : interviewHistory.filter((item) => {
          const matchesMeta =
            item.role.toLowerCase().includes(normalizedQuery) ||
            (item.domain || "").toLowerCase().includes(normalizedQuery) ||
            item.status.toLowerCase().includes(normalizedQuery);
          const matchesQuestions = (item.questions || []).some(
            (q) =>
              q.prompt.toLowerCase().includes(normalizedQuery) ||
              q.category.toLowerCase().includes(normalizedQuery)
          );
          return matchesMeta || matchesQuestions;
        });

    return {
      searchMatched,
      all: searchMatched.length,
      completed: searchMatched.filter((s) => s.status === "completed").length,
      highScore: searchMatched.filter(
        (s) => s.overallScore != null && s.overallScore >= 75
      ).length,
    };
  }, [interviewHistory, normalizedQuery]);

  const filteredHistory = useMemo(() => {
    if (historyFilter === "completed") {
      return historyCounts.searchMatched.filter((s) => s.status === "completed");
    }
    if (historyFilter === "high_score") {
      return historyCounts.searchMatched.filter(
        (s) => s.overallScore != null && s.overallScore >= 75
      );
    }
    return historyCounts.searchMatched;
  }, [historyCounts.searchMatched, historyFilter]);

  const targetRoleParam = data?.user?.targetRole || "Software Engineer";
  const currentStreak = stats.currentStreak || 0;
  const passRate =
    stats.questionsDone > 0
      ? Math.round((stats.questionsHighScored / stats.questionsDone) * 100)
      : 0;

  return (
    <SmoothScrollShell>
      <div className="min-h-screen bg-[#F8FAFC] font-sans text-[#0F172A] flex flex-col lg:flex-row">
        {/* Left Sidebar */}
        <StudentSidebar
          fullName={fullName}
          targetRole={data?.user?.targetRole}
          userRole={userRole}
          onSignOut={handleSignOut}
        />

        {/* Main Container */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen bg-[#F8FAFC]">
          {/* Sticky Top Header */}
          <header className="h-14 lg:h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3 shrink-0 relative lg:sticky lg:top-0 z-10">
            <div className="relative flex-1 lg:max-w-sm">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search interview tracks, domain skills..."
                aria-label="Search interview tracks and domain skills"
                className="w-full rounded-xl bg-slate-50/80 border border-slate-200 pl-9 pr-8 py-1.5 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:border-[#4F46E5] focus:outline-none transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="hidden lg:flex items-center gap-3 shrink-0">
              <Link
                href="/upload"
                className="rounded-xl bg-gradient-to-r from-[#4F46E5] to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-3.5 py-1.5 text-xs font-extrabold shadow-xs transition flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span>+ Start Mock Interview</span>
              </Link>

              <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-[#4F46E5] to-violet-600 text-white font-extrabold text-[11px] flex items-center justify-center shadow-xs">
                  {initials}
                </div>
                <div className="text-left">
                  <p className="text-xs font-extrabold text-slate-900 leading-none">{fullName}</p>
                  <p className="text-[10px] font-semibold text-slate-400 mt-0.5">Learner</p>
                </div>
              </div>
            </div>
          </header>

          {/* Spacious Vertical Rhythm Content Area */}
          <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 md:py-10 bg-[#F8FAFC] max-w-7xl mx-auto w-full space-y-8 sm:space-y-10 md:space-y-12 min-w-0">
            {/* ============================================================== */}
            {/* BAND 1 (Above the Fold): Welcome Header + 4 KPI Cards          */}
            {/* ============================================================== */}
            <ScrollSection immediate className="space-y-6">
              <PageHeader
                badge={
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                      currentStreak > 0
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : "bg-white text-slate-500 border-slate-200"
                    }`}
                  >
                    <Flame
                      className={`w-3.5 h-3.5 ${
                        currentStreak > 0 ? "text-amber-500" : "text-slate-400"
                      }`}
                    />
                    <span>Current Streak: {currentStreak}d</span>
                  </span>
                }
                title={<>Welcome back, {fullName} 👋</>}
                subtitle={
                  <>
                    {data?.user?.targetRole ? (
                      <>
                        Target Track:{" "}
                        <strong className="text-[#4F46E5] font-semibold">
                          {data.user.targetRole}
                        </strong>{" "}
                        ·{" "}
                      </>
                    ) : null}
                    Live Supabase PostgreSQL Analytics
                    {normalizedQuery ? (
                      <span className="ml-2 text-[#4F46E5] font-semibold">
                        · Filtering by &ldquo;{searchQuery.trim()}&rdquo;
                      </span>
                    ) : null}
                  </>
                }
                rightSlot={
                  <Link
                    href="/dashboard/resume-analyzer"
                    className="text-xs font-semibold text-[#4F46E5] bg-white border border-slate-200 px-4 py-2.5 rounded-xl shadow-card hover:shadow-cardHover hover:border-indigo-200 flex items-center gap-2 transition"
                  >
                    <FileSearch className="w-4 h-4 text-[#4F46E5]" />
                    <span>Analyze Resume ATS →</span>
                  </Link>
                }
              />

              {/* Error Banner */}
              {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-bold text-red-700 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={fetchDashboard}
                    className="px-3 py-1.5 rounded-xl bg-white border border-red-200 text-red-700 hover:bg-red-100 transition shrink-0"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Active Session Notice Card */}
              {inProgressSession && (
                <div className="bg-amber-50/90 rounded-2xl border border-amber-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">
                        SESSION IN PROGRESS
                      </span>
                      <h3 className="text-sm font-black text-slate-900 mt-1">
                        {inProgressSession.role}
                      </h3>
                      <p className="text-xs text-slate-600">
                        Domain: {inProgressSession.domain || "General"} · Started{" "}
                        {new Date(inProgressSession.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/interview/${inProgressSession.id}`}
                    className="bg-amber-600 hover:bg-amber-700 text-white rounded-xl px-4 py-2 text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition self-start sm:self-auto"
                  >
                    <span>Resume Interview</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

              {/* 4 KPI Summary Cards with Stagger & Hover Lift */}
              {loading && !data ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-pulse">
                  <div className="h-32 rounded-2xl bg-white border border-slate-200" />
                  <div className="h-32 rounded-2xl bg-white border border-slate-200" />
                  <div className="h-32 rounded-2xl bg-white border border-slate-200" />
                  <div className="h-32 rounded-2xl bg-white border border-slate-200" />
                </div>
              ) : (
                <StaggerGrid immediate className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* KPI 1 */}
                  <StaggerItem>
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-3 h-full">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                          INTERVIEWS GIVEN
                        </p>
                        <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
                          <Mic className="w-4 h-4" />
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <p className="text-3xl font-black text-slate-900 tracking-tight">
                            {stats.interviewsGiven}
                          </p>
                          <div className="mt-1.5 flex items-center gap-1.5">
                            {(stats.interviewsThisWeek || 0) > 0 ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                +{stats.interviewsThisWeek} this week
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-slate-400">
                                {stats.totalSessions} total sessions
                              </span>
                            )}
                          </div>
                        </div>
                        <KpiSparkline
                          values={kpiSparklines.questionsTrend}
                          stroke="#4F46E5"
                          gradientId="kpiInterviewsGrad"
                        />
                      </div>
                    </div>
                  </StaggerItem>

                  {/* KPI 2 */}
                  <StaggerItem>
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-3 h-full">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                          AVG SCORE
                        </p>
                        <span className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                          <BarChart3 className="w-4 h-4" />
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <p className="text-3xl font-black text-[#4F46E5] tracking-tight">
                            {stats.avgScore}%
                          </p>
                          <div className="mt-1.5">
                            {stats.scoreDelta != null ? (
                              <span
                                className={`inline-flex items-center gap-0.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                                  stats.scoreDelta >= 0
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-rose-50 text-rose-700 border-rose-200"
                                }`}
                              >
                                {stats.scoreDelta >= 0 ? (
                                  <TrendingUp className="w-3 h-3" />
                                ) : (
                                  <TrendingDown className="w-3 h-3" />
                                )}
                                {stats.scoreDelta >= 0
                                  ? `+${stats.scoreDelta}%`
                                  : `${stats.scoreDelta}%`}{" "}
                                vs last session
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-slate-400">
                                Across completed interviews
                              </span>
                            )}
                          </div>
                        </div>
                        <KpiSparkline
                          values={kpiSparklines.scoresTrend}
                          stroke="#7C3AED"
                          gradientId="kpiAvgGrad"
                        />
                      </div>
                    </div>
                  </StaggerItem>

                  {/* KPI 3 */}
                  <StaggerItem>
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-3 h-full">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                          PEAK SCORE
                        </p>
                        <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <Trophy className="w-4 h-4" />
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <p className="text-3xl font-black text-emerald-600 tracking-tight">
                            {stats.peakScore}%
                          </p>
                          <div className="mt-1.5">
                            {stats.peakScore > 0 ? (
                              <span
                                className={`inline-flex items-center text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                                  getScoreTier(stats.peakScore).badge
                                }`}
                              >
                                {getScoreTier(stats.peakScore).label}
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-slate-400">
                                Personal best
                              </span>
                            )}
                          </div>
                        </div>
                        <KpiSparkline
                          values={kpiSparklines.scoresTrend}
                          stroke="#10B981"
                          gradientId="kpiPeakGrad"
                        />
                      </div>
                    </div>
                  </StaggerItem>

                  {/* KPI 4 */}
                  <StaggerItem>
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-3 h-full">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                          QUESTIONS DONE
                        </p>
                        <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
                          <MessageSquareCheck className="w-4 h-4" />
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <p className="text-3xl font-black text-indigo-600 tracking-tight">
                            {stats.questionsDone}
                          </p>
                          <div className="mt-1.5">
                            {stats.questionsDone > 0 ? (
                              <span className="inline-flex items-center text-[10px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                                {stats.questionsHighScored} ≥ 75% ({passRate}%)
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-slate-400">
                                0 scored ≥ 75%
                              </span>
                            )}
                          </div>
                        </div>
                        <KpiSparkline
                          values={kpiSparklines.questionsTrend}
                          stroke="#6366F1"
                          gradientId="kpiQuestionsGrad"
                        />
                      </div>
                    </div>
                  </StaggerItem>
                </StaggerGrid>
              )}
            </ScrollSection>

            {/* ============================================================== */}
            {/* BAND 2 (First Scroll): Score Progression + Readiness Snapshot  */}
            {/* ============================================================== */}
            <ScrollSection>
              <SectionHeading
                title="Performance & Readiness"
                subtitle="Chronological mock interview score trajectory paired with your resume ATS and curriculum completion"
              />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-8 min-w-0">
                  <ScoreProgressionChart data={scoreProgression} />
                </div>
                <div className="lg:col-span-4 min-w-0">
                  <ResumeAndLearningSnapshotCard
                    resume={data?.latestResumeAnalysis || null}
                    learning={learningProgress}
                  />
                </div>
              </div>
            </ScrollSection>

            {/* ============================================================== */}
            {/* BAND 3 (Second Scroll): Skill Radar & Category + Activity Grid */}
            {/* ============================================================== */}
            <ScrollSection>
              <SectionHeading
                title="Competency & Consistency"
                subtitle="5-axis evaluation profile across interview categories alongside your 8-week daily practice streak"
              />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 min-w-0">
                  <ReadinessRadarAndBreakdown
                    radarMetrics={radarMetrics}
                    scoreByCategory={scoreByCategory}
                  />
                </div>
                <div className="lg:col-span-5 min-w-0">
                  <ActivityHeatmapCard
                    days={activityHeatmap}
                    currentStreak={currentStreak}
                    activeDays={stats.activeDaysLast56 || 0}
                  />
                </div>
              </div>
            </ScrollSection>

            {/* ============================================================== */}
            {/* BAND 4 (Third Scroll): Areas to Improve & Top Strengths        */}
            {/* ============================================================== */}
            <ScrollSection>
              <SectionHeading
                title="Diagnostic Insights"
                subtitle="Recurring coaching takeaways from your AI interview evaluations — hover any weakness to practice it directly"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {/* Areas to Improve */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                        <h3 className="text-xs font-black uppercase tracking-wider text-rose-600">
                          AREAS TO IMPROVE
                        </h3>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {filteredAreasToImprove.length} flagged
                      </span>
                    </div>

                    <div className="space-y-3">
                      {visibleAreasToImprove.length === 0 ? (
                        <div className="py-8 text-center text-xs font-semibold text-slate-400">
                          {normalizedQuery
                            ? `No improvement areas matching "${searchQuery.trim()}".`
                            : "No critical weaknesses flagged yet. Complete AI mock interviews to generate diagnostic feedback."}
                        </div>
                      ) : (
                        visibleAreasToImprove.map((item, idx) => {
                          const practiceHref = `/upload?role=${encodeURIComponent(
                            targetRoleParam
                          )}&focus=${encodeURIComponent(item.text)}`;

                          return (
                            <motion.div
                              key={`${item.text}-${idx}`}
                              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.35,
                                delay: prefersReducedMotion ? 0 : Math.min(idx * 0.08, 0.32),
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="group bg-rose-50/50 hover:bg-rose-50 rounded-xl p-3.5 border border-rose-100 hover:border-rose-200 flex items-center justify-between gap-2 text-xs transition"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-slate-800 leading-snug truncate">
                                  {item.text}
                                </p>
                                {item.category && (
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                    {item.category}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <Link
                                  href={practiceHref}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#4F46E5] hover:bg-indigo-700 text-white px-2.5 py-1 text-[10px] font-extrabold shadow-xs transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
                                >
                                  <span>Practice This →</span>
                                </Link>
                                <span className="text-[10px] font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md">
                                  x{item.count}
                                </span>
                              </div>
                            </motion.div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {filteredAreasToImprove.length > 4 && (
                    <button
                      type="button"
                      onClick={() => setShowAllWeaknesses((v) => !v)}
                      className="mt-4 pt-3 border-t border-slate-100 w-full flex items-center justify-center gap-1 text-xs font-extrabold text-[#4F46E5] hover:text-indigo-700 transition"
                    >
                      {showAllWeaknesses ? (
                        <>
                          <span>Show top 4</span>
                          <ChevronUp className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          <span>Show all ({filteredAreasToImprove.length})</span>
                          <ChevronDown className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Top Strengths */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        <h3 className="text-xs font-black uppercase tracking-wider text-emerald-600">
                          TOP STRENGTHS
                        </h3>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {filteredTopStrengths.length} verified
                      </span>
                    </div>

                    <div className="space-y-3">
                      {visibleTopStrengths.length === 0 ? (
                        <div className="py-8 text-center text-xs font-semibold text-slate-400">
                          {normalizedQuery
                            ? `No strengths matching "${searchQuery.trim()}".`
                            : "Key strengths will be highlighted automatically as you practice AI mock interviews."}
                        </div>
                      ) : (
                        visibleTopStrengths.map((item, idx) => (
                          <motion.div
                            key={`${item.text}-${idx}`}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.35,
                              delay: prefersReducedMotion ? 0 : Math.min(idx * 0.08, 0.32),
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="bg-emerald-50/50 rounded-xl p-3.5 border border-emerald-100 flex items-center justify-between gap-2 text-xs"
                          >
                            <p className="font-semibold text-slate-800 leading-snug pr-2 truncate">
                              {item.text}
                            </p>
                            <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md shrink-0">
                              x{item.count}
                            </span>
                          </motion.div>
                        ))
                      )}
                    </div>
                  </div>

                  {filteredTopStrengths.length > 4 && (
                    <button
                      type="button"
                      onClick={() => setShowAllStrengths((v) => !v)}
                      className="mt-4 pt-3 border-t border-slate-100 w-full flex items-center justify-center gap-1 text-xs font-extrabold text-[#4F46E5] hover:text-indigo-700 transition"
                    >
                      {showAllStrengths ? (
                        <>
                          <span>Show top 4</span>
                          <ChevronUp className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          <span>Show all ({filteredTopStrengths.length})</span>
                          <ChevronDown className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </ScrollSection>

            {/* ============================================================== */}
            {/* BAND 5 (Fourth Scroll): Interactive Interview History          */}
            {/* ============================================================== */}
            <ScrollSection>
              <SectionHeading
                title={`Interview History (${filteredHistory.length})`}
                subtitle="Click any session row to open the slide-over drawer with question-by-question AI feedback"
                rightSlot={
                  <div className="inline-flex flex-wrap items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
                    {(
                      [
                        { id: "all", label: `All (${historyCounts.all})` },
                        { id: "completed", label: `Completed (${historyCounts.completed})` },
                        { id: "high_score", label: `High Score ≥ 75% (${historyCounts.highScore})` },
                      ] as const
                    ).map((tab) => {
                      const active = historyFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setHistoryFilter(tab.id)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition ${
                            active
                              ? "bg-[#4F46E5] text-white shadow-xs"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                }
              />

              <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow">
                <div className="space-y-3.5">
                  {filteredHistory.length === 0 ? (
                    <div className="py-10 text-center text-xs font-semibold text-slate-400">
                      <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      {normalizedQuery || historyFilter !== "all" ? (
                        <span>No interview sessions match your current filter.</span>
                      ) : (
                        <span>
                          No completed interviews recorded yet. Click{" "}
                          <strong>+ Start Mock Interview</strong> above to begin!
                        </span>
                      )}
                    </div>
                  ) : (
                    filteredHistory.map((item, idx) => {
                      const scoreVal = item.overallScore;
                      const tier = getScoreTier(scoreVal);

                      return (
                        <motion.div
                          key={item.id}
                          role="button"
                          tabIndex={0}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.38,
                            delay: prefersReducedMotion ? 0 : Math.min(idx * 0.08, 0.4),
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          onClick={() => setSelectedSession(item)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedSession(item);
                            }
                          }}
                          className="group cursor-pointer bg-slate-50/70 hover:bg-indigo-50/45 rounded-2xl p-4 sm:p-4.5 border border-slate-200/80 hover:border-indigo-200 hover:shadow-xs transition-all flex items-center justify-between gap-3 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-[#4F46E5] transition truncate">
                                {item.role}
                              </h3>
                              {item.domain && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-indigo-50 text-[#4F46E5] border border-indigo-100">
                                  {item.domain}
                                </span>
                              )}
                              <span
                                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                  item.status === "completed"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {item.status}
                              </span>
                            </div>
                            <p className="text-[11px] font-semibold text-slate-400">
                              {new Date(item.createdAt).toLocaleDateString("en-US", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}{" "}
                              · {item.questionsAnswered} answered · {item.highScoreQuestions} ≥ 75%
                            </p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 group-hover:text-[#4F46E5] transition">
                              <Eye className="w-3.5 h-3.5" />
                              <span>Review</span>
                            </span>
                            <div
                              className={`w-11 h-11 rounded-full border-2 ${tier.ring} font-black text-xs flex items-center justify-center shadow-xs shrink-0`}
                            >
                              {scoreVal != null ? `${scoreVal}` : "—"}
                            </div>
                            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#4F46E5] group-hover:translate-x-1 transition-transform" />
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </div>
              </div>
            </ScrollSection>
          </main>
        </div>

        {/* Question-by-Question AI Feedback Slide-Over Drawer */}
        <SessionDetailDrawer
          session={selectedSession}
          onClose={() => setSelectedSession(null)}
        />
      </div>
    </SmoothScrollShell>
  );
}
