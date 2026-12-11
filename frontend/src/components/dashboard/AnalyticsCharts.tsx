"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import {
  TrendingUp,
  Target,
  Flame,
  FileSearch,
  GraduationCap,
  ArrowRight,
  Sparkles,
  CalendarDays,
} from "lucide-react";
import type {
  ActivityDay,
  CategoryScore,
  LearningProgressSnapshot,
  RadarMetric,
  ResumeAnalysisSnapshot,
  ScoreProgressionPoint,
} from "./types";

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function getScoreTier(score: number | null | undefined) {
  if (score == null) {
    return {
      ring: "border-slate-300 text-slate-500 bg-slate-50",
      badge: "bg-slate-100 text-slate-600 border-slate-200",
      bar: "bg-slate-300",
      text: "text-slate-500",
      stroke: "#94A3B8",
      label: "Pending",
    };
  }
  if (score >= 75) {
    return {
      ring: "border-emerald-500 text-emerald-700 bg-emerald-50",
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
      bar: "bg-emerald-500",
      text: "text-emerald-600",
      stroke: "#10B981",
      label: "Interview Ready",
    };
  }
  if (score >= 40) {
    return {
      ring: "border-amber-500 text-amber-700 bg-amber-50",
      badge: "bg-amber-50 text-amber-700 border-amber-200",
      bar: "bg-amber-500",
      text: "text-amber-600",
      stroke: "#F59E0B",
      label: "Developing",
    };
  }
  return {
    ring: "border-rose-500 text-rose-700 bg-rose-50",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    bar: "bg-rose-500",
    text: "text-rose-600",
    stroke: "#F43F5E",
    label: "Needs Focus",
  };
}

/* -------------------------------------------------------------------------- */
/* 1. KPI Mini Sparkline                                                      */
/* -------------------------------------------------------------------------- */
export function KpiSparkline({
  values,
  stroke = "#4F46E5",
  gradientId,
}: {
  values: number[];
  stroke?: string;
  gradientId: string;
}) {
  const mounted = useMounted();

  if (!mounted || values.length < 2) {
    return <div className="h-9 w-20 shrink-0" aria-hidden="true" />;
  }

  const chartData = values.map((val, idx) => ({ idx, val }));

  return (
    <div className="h-9 w-20 shrink-0" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 4, right: 2, left: 2, bottom: 2 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={stroke} stopOpacity={0.28} />
              <stop offset="95%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="val"
            stroke={stroke}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            isAnimationActive={true}
            animationDuration={600}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Performance Trend Area/Line Chart ("Score Progression")                 */
/* -------------------------------------------------------------------------- */
interface ProgressionTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: ScoreProgressionPoint }>;
}

function ScoreProgressionTooltip({ active, payload }: ProgressionTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }
  const point = payload[0].payload;
  const tier = getScoreTier(point.score);

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 backdrop-blur-xs p-3 shadow-lg text-xs max-w-[230px]">
      <div className="flex items-center justify-between gap-3 mb-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {new Date(point.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
        <span className={`text-[11px] font-black px-2 py-0.5 rounded-full border ${tier.badge}`}>
          {point.score}%
        </span>
      </div>
      <p className="font-extrabold text-slate-900 truncate">{point.role}</p>
      {point.domain && (
        <p className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">{point.domain}</p>
      )}
      <p className="text-[10px] font-semibold text-indigo-600 mt-1">
        {point.questionsCount} question{point.questionsCount === 1 ? "" : "s"} evaluated
      </p>
    </div>
  );
}

export function ScoreProgressionChart({ data }: { data: ScoreProgressionPoint[] }) {
  const mounted = useMounted();

  const latestScore = data.length > 0 ? data[data.length - 1].score : null;
  const firstScore = data.length > 0 ? data[0].score : null;
  const netChange =
    latestScore !== null && firstScore !== null && data.length > 1
      ? latestScore - firstScore
      : null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between h-full">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center border border-indigo-100">
              <TrendingUp className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm font-black text-slate-900">Score Progression</h2>
              <p className="text-[11px] font-semibold text-slate-400">
                Chronological performance across completed sessions
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-full">
            <span className="w-3 border-t-2 border-dashed border-emerald-500" />
            75% Target Readiness
          </span>
          {netChange !== null && (
            <span
              className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${
                netChange >= 0
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-rose-50 text-rose-700 border-rose-200"
              }`}
            >
              {netChange >= 0 ? `+${netChange}%` : `${netChange}%`} overall
            </span>
          )}
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex-1 min-h-[220px] rounded-xl border border-dashed border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center text-center p-6">
          <TrendingUp className="w-8 h-8 text-indigo-300 mb-2" />
          <p className="text-xs font-extrabold text-slate-700">No completed sessions yet</p>
          <p className="text-[11px] font-medium text-slate-400 mt-1 max-w-xs">
            Complete your first AI mock interview to unlock your score trajectory and readiness benchmark.
          </p>
          <Link
            href="/upload"
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white px-3.5 py-1.5 text-xs font-extrabold transition shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Start First Interview</span>
          </Link>
        </div>
      ) : !mounted ? (
        <div className="h-[230px] w-full animate-pulse rounded-xl bg-slate-50" />
      ) : (
        <div className="h-[230px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 14, left: -18, bottom: 2 }}>
              <defs>
                <linearGradient id="scoreProgressionFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="dateLabel"
                tick={{ fontSize: 11, fill: "#64748B", fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
                dy={6}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tick={{ fontSize: 11, fill: "#64748B", fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip content={<ScoreProgressionTooltip />} />
              <ReferenceLine
                y={75}
                stroke="#10B981"
                strokeDasharray="5 5"
                strokeWidth={1.75}
                label={{
                  value: "Target 75%",
                  position: "insideTopRight",
                  fill: "#059669",
                  fontSize: 10,
                  fontWeight: 700,
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#4F46E5"
                strokeWidth={2.75}
                fill="url(#scoreProgressionFill)"
                activeDot={{
                  r: 6,
                  fill: "#4F46E5",
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
                dot={{
                  r: 4,
                  fill: "#FFFFFF",
                  stroke: "#4F46E5",
                  strokeWidth: 2,
                }}
                animationDuration={750}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Skill & Category Radar Chart ("Readiness Radar") + Breakdown Bars       */
/* -------------------------------------------------------------------------- */
interface RadarTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: RadarMetric }>;
}

function ReadinessRadarTooltip({ active, payload }: RadarTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }
  const item = payload[0].payload;
  const tier = getScoreTier(item.sampleCount > 0 ? item.score : null);

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 backdrop-blur-xs px-3 py-2 shadow-lg text-xs">
      <p className="font-extrabold text-slate-900">{item.axis}</p>
      <div className="flex items-center gap-2 mt-1">
        <span className={`font-black ${tier.text}`}>
          {item.sampleCount > 0 ? `${item.score}%` : "No data"}
        </span>
        <span className="text-[10px] font-semibold text-slate-400">
          ({item.sampleCount} eval{item.sampleCount === 1 ? "" : "s"})
        </span>
      </div>
    </div>
  );
}

export function ReadinessRadarAndBreakdown({
  radarMetrics,
  scoreByCategory,
}: {
  radarMetrics: RadarMetric[];
  scoreByCategory: CategoryScore[];
}) {
  const mounted = useMounted();
  const hasAnyEvaluations = radarMetrics.some((m) => m.sampleCount > 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-violet-50 text-[#4F46E5] flex items-center justify-center border border-violet-100">
            <Target className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm font-black text-slate-900">Readiness Radar</h2>
            <p className="text-[11px] font-semibold text-slate-400">
              5-axis competency profile & category breakdown
            </p>
          </div>
        </div>
        <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full">
          5 Dimensions
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center flex-1">
        {/* Radar Chart */}
        <div className="lg:col-span-6 h-[240px] flex items-center justify-center relative">
          {!hasAnyEvaluations ? (
            <div className="w-full h-full rounded-xl border border-dashed border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center text-center p-4">
              <Target className="w-7 h-7 text-indigo-300 mb-1.5" />
              <p className="text-xs font-extrabold text-slate-700">Radar awaits evaluations</p>
              <p className="text-[11px] font-medium text-slate-400 mt-1">
                Answer interview questions to populate your 5-axis skill polygon.
              </p>
            </div>
          ) : !mounted ? (
            <div className="w-full h-full animate-pulse rounded-xl bg-slate-50" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarMetrics}>
                <PolarGrid stroke="#E2E8F0" />
                <PolarAngleAxis
                  dataKey="axis"
                  tick={{ fill: "#334155", fontSize: 11, fontWeight: 700 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tickCount={5}
                  tick={{ fill: "#94A3B8", fontSize: 9 }}
                  axisLine={false}
                />
                <Tooltip content={<ReadinessRadarTooltip />} />
                <Radar
                  name="Readiness"
                  dataKey="score"
                  stroke="#4F46E5"
                  strokeWidth={2.25}
                  fill="#6366F1"
                  fillOpacity={0.28}
                  animationDuration={750}
                />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Score by Category Breakdown Bars */}
        <div className="lg:col-span-6 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              SCORE BY CATEGORY
            </h3>
            <span className="text-[10px] font-semibold text-slate-400">Weighted avg</span>
          </div>

          {scoreByCategory.length === 0 ? (
            <p className="text-xs font-semibold text-slate-400 py-4 text-center">
              No category scores recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {scoreByCategory.map((cat, idx) => {
                const tier = getScoreTier(cat.questionCount > 0 ? cat.score : null);
                return (
                  <div key={`${cat.name}-${idx}`} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-800 capitalize">{cat.name}</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`font-black ${tier.text}`}>
                          {cat.questionCount > 0 ? `${cat.score}%` : "0%"}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400">
                          ({cat.questionCount}q)
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${cat.questionCount > 0 ? Math.max(cat.score, 6) : 0}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${tier.bar}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Practice Consistency & Streak Heatmap ("Activity Streak")               */
/* -------------------------------------------------------------------------- */
export function ActivityHeatmapCard({
  days,
  currentStreak,
  activeDays,
}: {
  days: ActivityDay[];
  currentStreak: number;
  activeDays: number;
}) {
  const [hovered, setHovered] = useState<ActivityDay | null>(null);

  // Organize 56 days into 8 columns (weeks) x 7 rows
  const weeks: ActivityDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const getCellStyle = (count: number) => {
    if (count === 0) return "bg-slate-100 border-slate-200/70";
    if (count === 1) return "bg-indigo-200 border-indigo-300/60";
    if (count <= 3) return "bg-indigo-400 border-indigo-500/50";
    return "bg-[#4F46E5] border-indigo-700/50";
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
            <CalendarDays className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm font-black text-slate-900">Activity Streak</h2>
            <p className="text-[11px] font-semibold text-slate-400">
              Last {days.length || 56} days of practice
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full border ${
            currentStreak > 0
              ? "bg-amber-50 text-amber-700 border-amber-200"
              : "bg-slate-50 text-slate-500 border-slate-200"
          }`}
        >
          <Flame className={`w-3.5 h-3.5 ${currentStreak > 0 ? "text-amber-500" : "text-slate-400"}`} />
          <span>{currentStreak}d streak</span>
        </span>
      </div>

      {/* Contribution Grid */}
      <div className="my-auto py-2">
        <div className="grid grid-cols-8 gap-1.5 w-full max-w-[280px] mx-auto">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1.5">
              {week.map((day) => (
                <button
                  key={day.date}
                  type="button"
                  onMouseEnter={() => setHovered(day)}
                  onFocus={() => setHovered(day)}
                  onMouseLeave={() => setHovered(null)}
                  title={`${day.label}: ${day.count} practice action${day.count === 1 ? "" : "s"}`}
                  className={`w-full aspect-square rounded-[5px] border transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-400 ${getCellStyle(
                    day.count
                  )}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Hover Detail & Legend */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold text-slate-500 truncate">
          {hovered ? (
            <>
              <strong className="text-slate-800">{hovered.label}:</strong> {hovered.count} action
              {hovered.count === 1 ? "" : "s"}
            </>
          ) : (
            <>
              <strong className="text-slate-800">{activeDays}</strong> active day
              {activeDays === 1 ? "" : "s"} in 8 weeks
            </>
          )}
        </span>

        <div className="flex items-center gap-1 shrink-0 text-[10px] font-bold text-slate-400">
          <span>Less</span>
          <span className="w-2.5 h-2.5 rounded-[3px] bg-slate-100 border border-slate-200" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-indigo-200" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-indigo-400" />
          <span className="w-2.5 h-2.5 rounded-[3px] bg-[#4F46E5]" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Resume ATS & Learning Progress Snapshot Card (Radial Rings)             */
/* -------------------------------------------------------------------------- */
function RadialRing({
  percentage,
  color,
  trackColor = "#E2E8F0",
  label,
}: {
  percentage: number | null;
  color: string;
  trackColor?: string;
  label: string;
}) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const clamped = percentage != null ? Math.max(0, Math.min(100, percentage)) : 0;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth="6"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xs font-black text-slate-900 leading-none">
          {percentage != null ? `${clamped}%` : "—"}
        </span>
        <span className="text-[8px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
          {label}
        </span>
      </div>
    </div>
  );
}

export function ResumeAndLearningSnapshotCard({
  resume,
  learning,
}: {
  resume: ResumeAnalysisSnapshot | null;
  learning: LearningProgressSnapshot;
}) {
  const atsColor =
    resume == null
      ? "#CBD5E1"
      : resume.atsScore >= 75
      ? "#10B981"
      : resume.atsScore >= 40
      ? "#F59E0B"
      : "#F43F5E";

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between gap-4 h-full">
      <div>
        <h2 className="text-sm font-black text-slate-900">Readiness Snapshot</h2>
        <p className="text-[11px] font-semibold text-slate-400">
          Resume ATS & active curriculum progress
        </p>
      </div>

      {/* Resume ATS Block */}
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 flex items-center gap-3.5">
        <RadialRing percentage={resume ? resume.atsScore : null} color={atsColor} label="ATS" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
            <FileSearch className="w-3.5 h-3.5 text-[#4F46E5]" />
            <span>Latest Resume ATS</span>
          </div>
          {resume ? (
            <>
              <p className="text-xs font-extrabold text-slate-900 truncate mt-0.5">
                {resume.targetRole}
              </p>
              <p className="text-[10px] font-semibold text-slate-500 truncate">
                {resume.fileName} ·{" "}
                {new Date(resume.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </>
          ) : (
            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
              No resume ATS scan recorded yet.
            </p>
          )}
          <Link
            href="/dashboard/resume-analyzer"
            className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#4F46E5] hover:text-indigo-700 mt-1.5 transition"
          >
            <span>Improve Resume</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Learning Module Progress Block */}
      <div className="rounded-xl border border-slate-200/80 bg-indigo-50/40 p-3.5 flex items-center gap-3.5">
        <RadialRing
          percentage={learning.completionPercentage}
          color="#4F46E5"
          trackColor="#E0E7FF"
          label="DONE"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-indigo-600">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Learning Modules</span>
          </div>
          <p className="text-xs font-extrabold text-slate-900 mt-0.5">
            {learning.completedModules} of {learning.totalModules || 0} modules completed
          </p>
          <p className="text-[10px] font-semibold text-slate-500">
            {learning.inProgressModules > 0
              ? `${learning.inProgressModules} module${learning.inProgressModules === 1 ? "" : "s"} in progress`
              : learning.completedModules > 0
              ? "Keep your momentum going"
              : "Start a structured roadmap"}
          </p>
          <Link
            href="/my-learning"
            className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#4F46E5] hover:text-indigo-700 mt-1.5 transition"
          >
            <span>Continue Learning</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
