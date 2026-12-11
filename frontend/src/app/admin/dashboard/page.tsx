"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Users,
  UserCheck,
  TrendingUp,
  RefreshCw,
  AlertTriangle,
  FileSearch,
  Sparkles,
} from "lucide-react";
import {
  PageHeader,
  ScrollSection,
  SectionHeading,
  StaggerGrid,
  StaggerItem,
} from "@/components/MotionPrimitives";
import { KpiSparkline } from "@/components/dashboard/AnalyticsCharts";
import {
  AdminActivityStream,
  InterviewVsAtsBarChart,
  LearningAndSkillGapsCard,
  RegistrationsAndActivityChart,
  RoleDistributionDonut,
  TargetTracksDonut,
  type AdminActivityEntry,
  type CategoryComparisonItem,
  type LearningAdoptionData,
  type SkillGapItem,
  type TargetTrackItem,
  type TimeSeriesPoint,
} from "@/components/admin/AdminDashboardCharts";

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalAssessments: number;
  completedAssessments: number;
  totalResumeAnalyses: number;
  avgAtsScore: number;
  avgPerformance: number;
  avgCompletionRate: number;
  roleDistribution: {
    user: number;
    admin: number;
  };
  dailyRegistrations: number[];
  registrationsTimeSeries: {
    days7: TimeSeriesPoint[];
    days30: TimeSeriesPoint[];
    allTime: TimeSeriesPoint[];
  };
  targetTracksBreakdown: TargetTrackItem[];
  scoreComparisonByCategory: CategoryComparisonItem[];
  topResumeSkillGaps: SkillGapItem[];
  learningAdoption: LearningAdoptionData;
  recentActivity: AdminActivityEntry[];
}

const INITIAL_STATS: AdminStats = {
  totalUsers: 0,
  activeUsers: 0,
  totalAssessments: 0,
  completedAssessments: 0,
  totalResumeAnalyses: 0,
  avgAtsScore: 0,
  avgPerformance: 0,
  avgCompletionRate: 0,
  roleDistribution: { user: 0, admin: 0 },
  dailyRegistrations: new Array(30).fill(0),
  registrationsTimeSeries: {
    days7: [],
    days30: [],
    allTime: [],
  },
  targetTracksBreakdown: [],
  scoreComparisonByCategory: [],
  topResumeSkillGaps: [],
  learningAdoption: {
    totalEnrollments: 0,
    totalTopicsCompleted: 0,
    totalCurriculumModules: 0,
    activeCoursesCount: 0,
    mostPopularCourse: null,
  },
  recentActivity: [],
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats>(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchStats = useCallback(async (isManualOrBackground = false) => {
    if (isManualOrBackground) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success || !data.stats) {
        setError(
          data.error ||
            (res.status === 401 || res.status === 403
              ? "Admin authentication required. Please log in with an administrator account."
              : "Could not load live admin metrics from Supabase.")
        );
        return;
      }

      const s = data.stats;
      setStats({
        totalUsers: s.totalUsers || 0,
        activeUsers: s.activeUsers || 0,
        totalAssessments: s.totalAssessments || 0,
        completedAssessments: s.completedAssessments || 0,
        totalResumeAnalyses: s.totalResumeAnalyses || 0,
        avgAtsScore: s.avgAtsScore || 0,
        avgPerformance: s.avgPerformance || 0,
        avgCompletionRate: s.avgCompletionRate || 0,
        roleDistribution: s.roleDistribution || { user: 0, admin: 0 },
        dailyRegistrations: s.dailyRegistrations || new Array(30).fill(0),
        registrationsTimeSeries: s.registrationsTimeSeries || {
          days7: [],
          days30: [],
          allTime: [],
        },
        targetTracksBreakdown: s.targetTracksBreakdown || [],
        scoreComparisonByCategory: s.scoreComparisonByCategory || [],
        topResumeSkillGaps: s.topResumeSkillGaps || [],
        learningAdoption: s.learningAdoption || INITIAL_STATS.learningAdoption,
        recentActivity: s.recentActivity || [],
      });
      setLastUpdated(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    } catch (err) {
      console.warn("Admin stats fetch error:", err);
      setError("Network error fetching real-time database metrics.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats(false);

    const onFocus = () => fetchStats(true);
    window.addEventListener("focus", onFocus);

    const onSearch = (e: Event) => {
      const custom = e as CustomEvent<string>;
      setSearchQuery(typeof custom.detail === "string" ? custom.detail : "");
    };
    window.addEventListener("preppilot:admin-search", onSearch);

    const interval = setInterval(() => fetchStats(true), 30000);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("preppilot:admin-search", onSearch);
      clearInterval(interval);
    };
  }, [fetchStats]);

  const activeRate =
    stats.totalUsers > 0 ? Math.round((stats.activeUsers / stats.totalUsers) * 100) : 0;

  const signupSpark = stats.registrationsTimeSeries.days7.map((d) => d.signups);
  const interviewSpark = stats.registrationsTimeSeries.days7.map((d) => d.interviews);
  const atsSpark = stats.registrationsTimeSeries.days7.map((d) => d.atsChecks);

  return (
    <div className="px-4 sm:px-6 lg:px-10 py-6 sm:py-8 md:py-10 max-w-7xl mx-auto w-full space-y-8 sm:space-y-10 font-sans min-w-0">
      {/* ================================================================== */}
      {/* BAND 1 (Above the Fold): PageHeader + Uniform 5-Card KPI Grid      */}
      {/* ================================================================== */}
      <ScrollSection immediate className="space-y-6">
        <PageHeader
          badge={
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              ADMIN OPERATIONS CONSOLE
            </span>
          }
          title="Dashboard"
          subtitle="Real-time platform analytics synced from learner profiles, interviews, ATS audits, and curriculum completions."
          rightSlot={
            <div className="flex flex-wrap items-center gap-2.5">
              {lastUpdated && !loading && (
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                  Live Synced · {lastUpdated}
                </span>
              )}
              <button
                type="button"
                onClick={() => fetchStats(true)}
                disabled={loading || refreshing}
                className="text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-200 px-4 py-2 rounded-xl shadow-card flex items-center gap-2 transition disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    loading || refreshing ? "animate-spin text-[#4F46E5]" : "text-slate-500"
                  }`}
                />
                <span>
                  {loading ? "Loading Metrics…" : refreshing ? "Refreshing…" : "Refresh Metrics"}
                </span>
              </button>
            </div>
          }
        />

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-xs font-semibold text-rose-700 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => fetchStats(true)}
              className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 transition shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Uniform 5-Card Aligned KPI Grid */}
        <StaggerGrid
          immediate
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch"
        >
          {/* KPI 1: Total Users */}
          <StaggerItem className="h-full">
            <div className="h-full bg-white rounded-2xl border border-slate-200 p-5 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Total Users
                </span>
                <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="font-heading text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                    {loading ? "…" : stats.totalUsers.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 mt-1">
                    {stats.roleDistribution.user} learners · {stats.roleDistribution.admin} admin
                  </p>
                </div>
                <KpiSparkline
                  values={signupSpark}
                  stroke="#4F46E5"
                  gradientId="adminKpiUsers"
                />
              </div>
            </div>
          </StaggerItem>

          {/* KPI 2: Active Users (30d) */}
          <StaggerItem className="h-full">
            <div className="h-full bg-white rounded-2xl border border-slate-200 p-5 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Active (30d)
                </span>
                <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="font-heading text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                  {loading ? "…" : stats.activeUsers.toLocaleString()}
                </p>
                <span className="inline-flex items-center mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {activeRate}% active rate
                </span>
              </div>
            </div>
          </StaggerItem>

          {/* KPI 3: Completion Rate */}
          <StaggerItem className="h-full">
            <div className="h-full bg-white rounded-2xl border border-slate-200 p-5 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Completion Rate
                </span>
                <span className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="font-heading text-2xl md:text-3xl font-bold text-violet-600 tracking-tight">
                  {loading ? "…" : `${stats.avgCompletionRate}%`}
                </p>
                <p className="text-[11px] font-medium text-slate-500 mt-1">
                  {stats.completedAssessments} of {stats.totalAssessments} finished
                </p>
              </div>
            </div>
          </StaggerItem>

          {/* KPI 4: Mock Interviews */}
          <StaggerItem className="h-full">
            <div className="h-full bg-white rounded-2xl border border-slate-200 p-5 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Mock Interviews
                </span>
                <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="font-heading text-2xl md:text-3xl font-bold text-[#4F46E5] tracking-tight">
                    {loading ? "…" : stats.totalAssessments.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 mt-1">
                    Avg score: {stats.avgPerformance}%
                  </p>
                </div>
                <KpiSparkline
                  values={interviewSpark}
                  stroke="#10B981"
                  gradientId="adminKpiInterviews"
                />
              </div>
            </div>
          </StaggerItem>

          {/* KPI 5: Resume ATS Checks */}
          <StaggerItem className="h-full">
            <div className="h-full bg-white rounded-2xl border border-slate-200 p-5 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Resume ATS Checks
                </span>
                <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                  <FileSearch className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="font-heading text-2xl md:text-3xl font-bold text-amber-600 tracking-tight">
                    {loading ? "…" : stats.totalResumeAnalyses.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 mt-1">
                    Avg ATS: {stats.avgAtsScore}%
                  </p>
                </div>
                <KpiSparkline
                  values={atsSpark}
                  stroke="#F59E0B"
                  gradientId="adminKpiAts"
                />
              </div>
            </div>
          </StaggerItem>
        </StaggerGrid>
      </ScrollSection>

      {/* ================================================================== */}
      {/* BAND 2 (First Scroll): User Registrations & Platform Activity      */}
      {/* ================================================================== */}
      <ScrollSection>
        <SectionHeading
          title="Growth & Platform Activity"
          subtitle="Track daily registrations, interview volume, and ATS resume scans across timeframes"
        />
        <RegistrationsAndActivityChart series={stats.registrationsTimeSeries} />
      </ScrollSection>

      {/* ================================================================== */}
      {/* BAND 3 (Second Scroll): Role Distribution & Target Tracks (2-col)  */}
      {/* ================================================================== */}
      <ScrollSection>
        <SectionHeading
          title="Audience & Target Career Tracks"
          subtitle="Account roles paired with the engineering tracks learners are actively preparing for"
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="min-w-0">
            <RoleDistributionDonut
              userCount={stats.roleDistribution.user}
              adminCount={stats.roleDistribution.admin}
              loading={loading}
            />
          </div>
          <div className="min-w-0">
            <TargetTracksDonut tracks={stats.targetTracksBreakdown} />
          </div>
        </div>
      </ScrollSection>

      {/* ================================================================== */}
      {/* BAND 4 (Third Scroll): Interview vs ATS & Curriculum Adoption      */}
      {/* ================================================================== */}
      <ScrollSection>
        <SectionHeading
          title="Readiness & Curriculum Engagement"
          subtitle="Compare mock interview scores against resume ATS match and monitor syllabus adoption"
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="min-w-0">
            <InterviewVsAtsBarChart data={stats.scoreComparisonByCategory} />
          </div>
          <div className="min-w-0">
            <LearningAndSkillGapsCard
              learning={stats.learningAdoption}
              skillGaps={stats.topResumeSkillGaps}
            />
          </div>
        </div>
      </ScrollSection>

      {/* ================================================================== */}
      {/* BAND 5 (Fourth Scroll): Filterable Recent Platform Activity Stream */}
      {/* ================================================================== */}
      <ScrollSection>
        <SectionHeading
          title="Live Platform Activity"
          subtitle="Filterable real-time stream of candidate interviews, ATS scans, course enrollments, and admin actions"
        />
        <AdminActivityStream
          activities={stats.recentActivity}
          loading={loading}
          searchQuery={searchQuery}
        />
      </ScrollSection>
    </div>
  );
}
