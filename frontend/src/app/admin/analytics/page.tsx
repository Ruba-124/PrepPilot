"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";
import {
  Activity,
  Award,
  CheckCircle2,
  FileSearch,
  Filter,
  GitBranch,
  Layers,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  PageHeader,
  ScrollSection,
  SectionHeading,
  StaggerGrid,
  StaggerItem,
} from "@/components/MotionPrimitives";

interface AnalyticsData {
  totalRegistrations: number;
  totalSessions: number;
  completedSessions: number;
  avgScore: number;
  passRate: number;
  totalResumeAnalyses?: number;
  avgAtsScore?: number;
  roleDistribution: {
    users: number;
    admins: number;
  };
  performanceTimeSeries: Array<{
    label: string;
    interviewsCount: number;
    avgInterviewScore: number | null;
    avgAtsScore: number | null;
  }>;
  scoreDistribution: {
    excellent: number;
    good: number;
    average: number;
    needsImprovement: number;
  };
  competencyRadar: Array<{
    axis: string;
    score: number;
    sampleCount: number;
  }>;
  conversionFunnel: Array<{
    stage: string;
    count: number;
  }>;
  atsVsInterviewScatter: Array<{
    candidateName: string;
    atsScore: number;
    interviewScore: number;
    role: string;
  }>;
}

const SCORE_BAND_META = [
  { key: "excellent", label: "Excellent (≥ 85%)", color: "#10B981", pill: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  { key: "good", label: "Good (70–84%)", color: "#4F46E5", pill: "bg-indigo-50 text-[#4F46E5] border-indigo-200" },
  { key: "average", label: "Average (50–69%)", color: "#F59E0B", pill: "bg-amber-50 text-amber-800 border-amber-200" },
  { key: "needsImprovement", label: "Needs Focus (< 50%)", color: "#F43F5E", pill: "bg-rose-50 text-rose-800 border-rose-200" },
] as const;

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export default function AdminAnalyticsPage() {
  const mounted = useMounted();
  const [range, setRange] = useState("30d");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/analytics?range=${range}`, { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setError(json.error || "Failed to load platform analytics.");
      } else {
        setData(json.analytics);
      }
    } catch {
      setError("Network error while fetching analytics.");
    }
    setLoading(false);
  }, [range]);

  useEffect(() => {
    fetchAnalytics();
    const onFocus = () => fetchAnalytics();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [fetchAnalytics]);

  const scoreBandRows = useMemo(() => {
    if (!data) return [];
    const sd = data.scoreDistribution;
    const total = sd.excellent + sd.good + sd.average + sd.needsImprovement;
    return SCORE_BAND_META.map((meta) => {
      const count = sd[meta.key];
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return { ...meta, count, pct, total };
    });
  }, [data]);

  const totalScoreBands = scoreBandRows.reduce((s, r) => s + r.count, 0);

  const scatterSummary = useMemo(() => {
    const pts = data?.atsVsInterviewScatter || [];
    if (pts.length === 0) return null;
    const highAts = pts.filter((p) => p.atsScore >= 70);
    const lowAts = pts.filter((p) => p.atsScore < 70);
    const avgHigh =
      highAts.length > 0
        ? Math.round(highAts.reduce((s, p) => s + p.interviewScore, 0) / highAts.length)
        : null;
    const avgLow =
      lowAts.length > 0
        ? Math.round(lowAts.reduce((s, p) => s + p.interviewScore, 0) / lowAts.length)
        : null;
    return { count: pts.length, avgHigh, avgLow };
  }, [data?.atsVsInterviewScatter]);

  return (
    <div className="px-4 sm:px-6 lg:px-10 py-6 sm:py-8 md:py-10 max-w-7xl mx-auto w-full space-y-8 sm:space-y-10 font-sans min-w-0">
      {/* ================================================================== */}
      {/* BAND 1: PageHeader + Balanced 5-Card KPI Grid                      */}
      {/* ================================================================== */}
      <ScrollSection immediate className="space-y-6">
        <PageHeader
          badge={
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#4F46E5] bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
              <Activity className="w-3 h-3" />
              COHORT INTELLIGENCE
            </span>
          }
          title="Platform Analytics"
          subtitle="Deep performance benchmarks, conversion funnel diagnostics, and ATS-to-interview correlation."
          rightSlot={
            <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-card">
              {[
                { label: "7 Days", value: "7d" },
                { label: "30 Days", value: "30d" },
                { label: "90 Days", value: "90d" },
                { label: "1 Year", value: "1y" },
                { label: "All Time", value: "all" },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setRange(item.value)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                    range === item.value
                      ? "bg-[#4F46E5] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          }
        />

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {loading || !data ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200 p-5" />
            ))}
          </div>
        ) : (
          <StaggerGrid
            immediate
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 items-stretch"
          >
            {/* 1. User Registrations */}
            <StaggerItem className="h-full">
              <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    User Registrations
                  </span>
                  <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </span>
                </div>
                <div>
                  <p className="font-heading text-3xl font-bold text-slate-900 tracking-tight">
                    {data.totalRegistrations}
                  </p>
                  <span className="block text-[11px] font-medium text-slate-500 mt-1">
                    {data.roleDistribution.users} learners · {data.roleDistribution.admins} admins
                  </span>
                </div>
              </div>
            </StaggerItem>

            {/* 2. Interviews Conducted */}
            <StaggerItem className="h-full">
              <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Interviews Conducted
                  </span>
                  <span className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </span>
                </div>
                <div>
                  <p className="font-heading text-3xl font-bold text-[#4F46E5] tracking-tight">
                    {data.totalSessions}
                  </p>
                  <span className="block text-[11px] font-medium text-slate-500 mt-1">
                    {data.completedSessions} completed
                  </span>
                </div>
              </div>
            </StaggerItem>

            {/* 3. Mean Assessment Score */}
            <StaggerItem className="h-full">
              <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Mean Score
                  </span>
                  <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </span>
                </div>
                <div>
                  <p className="font-heading text-3xl font-bold text-emerald-600 tracking-tight">
                    {data.avgScore}%
                  </p>
                  <span className="block text-[11px] font-medium text-slate-500 mt-1">
                    Platform average
                  </span>
                </div>
              </div>
            </StaggerItem>

            {/* 4. Assessment Pass Rate */}
            <StaggerItem className="h-full">
              <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Pass Rate
                  </span>
                  <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4" />
                  </span>
                </div>
                <div>
                  <p className="font-heading text-3xl font-bold text-violet-600 tracking-tight">
                    {data.passRate}%
                  </p>
                  <span className="block text-[11px] font-medium text-slate-500 mt-1">
                    Score ≥ 70% threshold
                  </span>
                </div>
              </div>
            </StaggerItem>

            {/* 5. Resume ATS Checks */}
            <StaggerItem className="h-full">
              <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-card hover:shadow-cardHover hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Resume ATS Checks
                  </span>
                  <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                    <FileSearch className="w-4 h-4" />
                  </span>
                </div>
                <div>
                  <p className="font-heading text-3xl font-bold text-amber-600 tracking-tight">
                    {data.totalResumeAnalyses ?? 0}
                  </p>
                  <span className="block text-[11px] font-medium text-slate-500 mt-1">
                    Mean ATS Score: {data.avgAtsScore ?? 0}%
                  </span>
                </div>
              </div>
            </StaggerItem>
          </StaggerGrid>
        )}
      </ScrollSection>

      {/* ================================================================== */}
      {/* BAND 2: Multi-Metric Performance vs. Volume Composed Chart         */}
      {/* ================================================================== */}
      {!loading && data && (
        <ScrollSection>
          <SectionHeading
            title="Performance vs. Session Volume"
            subtitle="Dual-axis view combining interview count bars with average interview and ATS score trajectories"
          />

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-heading text-base md:text-lg font-semibold text-slate-800">
                    Multi-Metric Composed Trajectory
                  </h3>
                  <p className="text-xs text-slate-500">
                    Bars show interview volume (left axis); smooth lines track score % (right axis)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-indigo-200 border border-indigo-300" />
                  Interviews Conducted
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#4F46E5]" />
                  Avg Interview Score
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-amber-500" />
                  Avg ATS Score
                </span>
              </div>
            </div>

            {!mounted ? (
              <div className="h-[280px] w-full animate-pulse rounded-xl bg-slate-50" />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={data.performanceTimeSeries}
                    margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "#64748B", fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="left"
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: "#64748B", fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      domain={[0, 100]}
                      tick={{ fontSize: 11, fill: "#64748B", fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#E2E8F0",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="interviewsCount"
                      name="Interviews"
                      fill="#C7D2FE"
                      radius={[6, 6, 0, 0]}
                      barSize={24}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="avgInterviewScore"
                      name="Avg Interview Score (%)"
                      stroke="#4F46E5"
                      strokeWidth={2.75}
                      connectNulls
                      dot={{ r: 3.5, fill: "#4F46E5" }}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="avgAtsScore"
                      name="Avg ATS Score (%)"
                      stroke="#F59E0B"
                      strokeWidth={2.5}
                      strokeDasharray="4 4"
                      connectNulls
                      dot={{ r: 3.5, fill: "#F59E0B" }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </ScrollSection>
      )}

      {/* ================================================================== */}
      {/* BAND 3: Score Band Breakdown + Cohort Competency Radar             */}
      {/* ================================================================== */}
      {!loading && data && (
        <ScrollSection>
          <SectionHeading
            title="Score Bands & Cohort Competency Radar"
            subtitle="Inspect candidate readiness tiers alongside platform-wide 5-axis skill averages"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Score Distribution: Horizontal Stacked Bar + Donut Breakdown */}
            <div className="h-full min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between gap-5">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-heading text-base md:text-lg font-semibold text-slate-800">
                    Score Distribution
                  </h3>
                  <p className="text-xs text-slate-500">
                    {totalScoreBands} completed interview{totalScoreBands === 1 ? "" : "s"} grouped by readiness band
                  </p>
                </div>
              </div>

              {/* Sleek Horizontal Stacked Bar */}
              <div className="space-y-2">
                <div className="w-full h-4 rounded-full bg-slate-100 overflow-hidden flex">
                  {totalScoreBands > 0 &&
                    scoreBandRows.map((band) =>
                      band.count > 0 ? (
                        <div
                          key={band.key}
                          style={{
                            width: `${(band.count / totalScoreBands) * 100}%`,
                            backgroundColor: band.color,
                          }}
                          title={`${band.label}: ${band.count} (${band.pct}%)`}
                          className="h-full transition-all duration-500"
                        />
                      ) : null
                    )}
                </div>
              </div>

              {/* Donut + Exact Band Legend */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center flex-1">
                <div className="sm:col-span-5 h-[190px] relative flex items-center justify-center">
                  {totalScoreBands === 0 || !mounted ? (
                    <div className="w-32 h-32 rounded-full border-[12px] border-slate-100 flex flex-col items-center justify-center">
                      <span className="font-heading text-lg font-bold text-slate-900">0</span>
                      <span className="text-[10px] font-semibold uppercase text-slate-400">
                        Scored
                      </span>
                    </div>
                  ) : (
                    <>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={scoreBandRows.filter((b) => b.count > 0)}
                            dataKey="count"
                            nameKey="label"
                            cx="50%"
                            cy="50%"
                            innerRadius={46}
                            outerRadius={70}
                            paddingAngle={3}
                            stroke="none"
                          >
                            {scoreBandRows
                              .filter((b) => b.count > 0)
                              .map((b) => (
                                <Cell key={b.key} fill={b.color} />
                              ))}
                          </Pie>
                          <Tooltip
                            formatter={(val: unknown, name: unknown) => [
                              `${val} (${totalScoreBands > 0 ? Math.round((Number(val) / totalScoreBands) * 100) : 0}%)`,
                              String(name),
                            ]}
                            contentStyle={{
                              borderRadius: "12px",
                              borderColor: "#E2E8F0",
                              fontSize: "12px",
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-heading text-xl font-bold text-slate-900">
                          {totalScoreBands}
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          Scored
                        </span>
                      </div>
                    </>
                  )}
                </div>

                <div className="sm:col-span-7 space-y-2">
                  {scoreBandRows.map((band) => (
                    <div
                      key={band.key}
                      className={`px-3 py-2 rounded-xl border text-xs flex items-center justify-between ${band.pill}`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: band.color }}
                        />
                        <span className="font-semibold truncate">{band.label}</span>
                      </div>
                      <span className="font-bold shrink-0">
                        {band.count} ({band.pct}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Cohort Skill & Competency Radar Benchmark */}
            <div className="h-full min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center shrink-0">
                    <Target className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-heading text-base md:text-lg font-semibold text-slate-800">
                      Skill &amp; Competency Radar Benchmark
                    </h3>
                    <p className="text-xs text-slate-500">
                      Cohort-wide average across 5 interview evaluation dimensions
                    </p>
                  </div>
                </div>
              </div>

              {!data.competencyRadar.some((c) => c.score > 0) ? (
                <div className="flex-1 min-h-[240px] rounded-xl border border-dashed border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center text-center p-6">
                  <Target className="w-7 h-7 text-slate-300 mb-2" />
                  <p className="text-xs font-semibold text-slate-500">
                    No evaluated question answers in this date range.
                  </p>
                </div>
              ) : !mounted ? (
                <div className="h-[250px] w-full animate-pulse rounded-xl bg-slate-50" />
              ) : (
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data.competencyRadar}>
                      <PolarGrid stroke="#E2E8F0" />
                      <PolarAngleAxis
                        dataKey="axis"
                        tick={{ fill: "#334155", fontSize: 11, fontWeight: 600 }}
                      />
                      <PolarRadiusAxis
                        angle={90}
                        domain={[0, 100]}
                        tickCount={5}
                        tick={{ fill: "#94A3B8", fontSize: 9 }}
                        axisLine={false}
                      />
                      <Tooltip
                        formatter={(val: unknown) => [`${val}%`, "Cohort Avg"]}
                        contentStyle={{
                          borderRadius: "12px",
                          borderColor: "#E2E8F0",
                          fontSize: "12px",
                        }}
                      />
                      <Radar
                        name="Cohort Benchmark"
                        dataKey="score"
                        stroke="#4F46E5"
                        strokeWidth={2.25}
                        fill="#6366F1"
                        fillOpacity={0.28}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </ScrollSection>
      )}

      {/* ================================================================== */}
      {/* BAND 4: Conversion Funnel + ATS vs. Interview Scatter Correlation  */}
      {/* ================================================================== */}
      {!loading && data && (
        <ScrollSection>
          <SectionHeading
            title="Candidate Journey & ATS Correlation"
            subtitle="Measure stage-by-stage drop-off and how Resume ATS readiness predicts mock interview scores"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Candidate Conversion Funnel */}
            <div className="h-full min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between gap-5">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center shrink-0">
                  <Filter className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-heading text-base md:text-lg font-semibold text-slate-800">
                    Candidate Conversion Funnel
                  </h3>
                  <p className="text-xs text-slate-500">
                    Signups → Resume Uploaded → Mock Interview Taken → Passed ≥ 70%
                  </p>
                </div>
              </div>

              <div className="space-y-4 my-auto">
                {data.conversionFunnel.map((step, idx) => {
                  const topCount = Math.max(data.conversionFunnel[0]?.count || 1, 1);
                  const prevCount =
                    idx === 0 ? step.count : Math.max(data.conversionFunnel[idx - 1].count, 0);
                  const pctOfTotal = Math.min(100, Math.round((step.count / topCount) * 100));
                  const stepConversion =
                    idx === 0
                      ? 100
                      : prevCount > 0
                      ? Math.min(100, Math.round((step.count / prevCount) * 100))
                      : 0;
                  const colors = ["#4F46E5", "#6D28D9", "#0EA5E9", "#10B981"];

                  return (
                    <div key={step.stage} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            0{idx + 1}
                          </span>
                          <span className="font-semibold text-slate-800">{step.stage}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{step.count}</span>
                          {idx > 0 && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              {stepConversion}% from prev
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          style={{
                            width: `${step.count > 0 ? Math.max(pctOfTotal, 6) : 0}%`,
                            backgroundColor: colors[idx % colors.length],
                          }}
                          className="h-full rounded-full transition-all duration-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ATS Score vs. Interview Score Scatter / Correlation Card */}
            <div className="h-full min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                    <GitBranch className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-heading text-base md:text-lg font-semibold text-slate-800">
                      ATS Score vs. Interview Score Correlation
                    </h3>
                    <p className="text-xs text-slate-500">
                      Each point compares a learner&apos;s Resume ATS score against their interview average
                    </p>
                  </div>
                </div>
                {scatterSummary && (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-[#4F46E5] border border-indigo-200">
                    {scatterSummary.count} matched learner{scatterSummary.count === 1 ? "" : "s"}
                  </span>
                )}
              </div>

              {data.atsVsInterviewScatter.length === 0 ? (
                <div className="flex-1 min-h-[220px] rounded-xl border border-dashed border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center text-center p-6">
                  <GitBranch className="w-7 h-7 text-slate-300 mb-2" />
                  <p className="text-xs font-semibold text-slate-500">
                    Waiting for learners with both an ATS scan and a completed interview.
                  </p>
                </div>
              ) : !mounted ? (
                <div className="h-[220px] w-full animate-pulse rounded-xl bg-slate-50" />
              ) : (
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 16, left: -16, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis
                        type="number"
                        dataKey="atsScore"
                        name="Resume ATS Score"
                        domain={[0, 100]}
                        tick={{ fontSize: 11, fill: "#64748B" }}
                        tickFormatter={(v) => `${v}%`}
                      />
                      <YAxis
                        type="number"
                        dataKey="interviewScore"
                        name="Interview Score"
                        domain={[0, 100]}
                        tick={{ fontSize: 11, fill: "#64748B" }}
                        tickFormatter={(v) => `${v}%`}
                      />
                      <ZAxis range={[70, 120]} />
                      <Tooltip
                        cursor={{ strokeDasharray: "3 3" }}
                        content={({ active, payload }) => {
                          if (!active || !payload || !payload[0]?.payload) return null;
                          const pt = payload[0].payload as {
                            candidateName: string;
                            atsScore: number;
                            interviewScore: number;
                            role: string;
                          };
                          return (
                            <div className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg text-xs">
                              <p className="font-bold text-slate-900">{pt.candidateName}</p>
                              <p className="text-[11px] text-slate-500 mb-1">{pt.role}</p>
                              <p className="text-[11px] font-semibold text-amber-600">
                                ATS Score: {pt.atsScore}%
                              </p>
                              <p className="text-[11px] font-semibold text-[#4F46E5]">
                                Interview Score: {pt.interviewScore}%
                              </p>
                            </div>
                          );
                        }}
                      />
                      <Scatter
                        name="Learners"
                        data={data.atsVsInterviewScatter}
                        fill="#4F46E5"
                      />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              )}

              {scatterSummary && (scatterSummary.avgHigh != null || scatterSummary.avgLow != null) && (
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                  <span>
                    ATS ≥ 70% avg interview:{" "}
                    <strong className="text-emerald-600">
                      {scatterSummary.avgHigh != null ? `${scatterSummary.avgHigh}%` : "—"}
                    </strong>
                  </span>
                  <span>
                    ATS &lt; 70% avg interview:{" "}
                    <strong className="text-amber-600">
                      {scatterSummary.avgLow != null ? `${scatterSummary.avgLow}%` : "—"}
                    </strong>
                  </span>
                </div>
              )}
            </div>
          </div>
        </ScrollSection>
      )}
    </div>
  );
}
