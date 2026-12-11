"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import {
  Activity,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  FileSearch,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";

export interface TimeSeriesPoint {
  date: string;
  label: string;
  signups: number;
  interviews: number;
  atsChecks: number;
}

export interface TargetTrackItem {
  name: string;
  value: number;
}

export interface CategoryComparisonItem {
  category: string;
  interviewScore: number;
  atsScore: number;
}

export interface SkillGapItem {
  skill: string;
  count: number;
  pct: number;
}

export interface LearningAdoptionData {
  totalEnrollments: number;
  totalTopicsCompleted: number;
  totalCurriculumModules: number;
  activeCoursesCount: number;
  mostPopularCourse: { title: string; enrollments: number } | null;
}

export interface AdminActivityEntry {
  id: string;
  actorName: string;
  actorInitials: string;
  text: string;
  timeAgo: string;
  type: "session" | "resume" | "enrollment" | "user" | "admin";
}

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

/* -------------------------------------------------------------------------- */
/* 1. User Registrations & Platform Activity Area Chart (7D / 30D / All Time) */
/* -------------------------------------------------------------------------- */
type TimeframeKey = "days7" | "days30" | "allTime";

function ActivityTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: TimeSeriesPoint }>;
}) {
  if (!active || !payload || !payload[0]?.payload) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 backdrop-blur-xs p-3 shadow-lg text-xs space-y-1">
      <p className="font-bold text-slate-900">{pt.label}</p>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 font-medium">Signups</span>
        <span className="font-bold text-[#4F46E5]">{pt.signups}</span>
      </div>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 font-medium">Interviews</span>
        <span className="font-bold text-emerald-600">{pt.interviews}</span>
      </div>
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="text-slate-500 font-medium">ATS Checks</span>
        <span className="font-bold text-amber-600">{pt.atsChecks}</span>
      </div>
    </div>
  );
}

export function RegistrationsAndActivityChart({
  series,
}: {
  series: {
    days7: TimeSeriesPoint[];
    days30: TimeSeriesPoint[];
    allTime: TimeSeriesPoint[];
  };
}) {
  const mounted = useMounted();
  const [timeframe, setTimeframe] = useState<TimeframeKey>("days30");

  const activeData = series[timeframe] || [];
  const totalSignups = activeData.reduce((s, d) => s + d.signups, 0);
  const totalInterviews = activeData.reduce((s, d) => s + d.interviews, 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-heading text-base md:text-lg font-semibold text-slate-800">
              User Registrations &amp; Platform Activity
            </h3>
            <p className="text-xs text-slate-500">
              {totalSignups} signups · {totalInterviews} mock interviews in selected window
            </p>
          </div>
        </div>

        {/* Timeframe Toggle */}
        <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 self-start sm:self-auto">
          {(
            [
              { id: "days7", label: "7D" },
              { id: "days30", label: "30D" },
              { id: "allTime", label: "All Time" },
            ] as const
          ).map((tf) => {
            const active = timeframe === tf.id;
            return (
              <button
                key={tf.id}
                type="button"
                onClick={() => setTimeframe(tf.id)}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition ${
                  active
                    ? "bg-[#4F46E5] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tf.label}
              </button>
            );
          })}
        </div>
      </div>

      {!mounted ? (
        <div className="h-[250px] w-full animate-pulse rounded-xl bg-slate-50" />
      ) : (
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activeData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="adminSignupsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="adminInterviewsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#64748B", fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
                minTickGap={18}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#64748B", fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<ActivityTooltip />} />
              <Area
                type="monotone"
                dataKey="signups"
                name="Signups"
                stroke="#4F46E5"
                strokeWidth={2.5}
                fill="url(#adminSignupsFill)"
                animationDuration={650}
              />
              <Area
                type="monotone"
                dataKey="interviews"
                name="Mock Interviews"
                stroke="#10B981"
                strokeWidth={2}
                fill="url(#adminInterviewsFill)"
                animationDuration={650}
              />
              <Area
                type="monotone"
                dataKey="atsChecks"
                name="ATS Checks"
                stroke="#F59E0B"
                strokeWidth={2}
                fill="none"
                strokeDasharray="4 4"
                animationDuration={650}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-slate-100 text-[11px] font-medium text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" />
          User Signups
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          Mock Interviews
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 border-t-2 border-dashed border-amber-500" />
          Resume ATS Checks
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Account Role Distribution Donut Chart                                   */
/* -------------------------------------------------------------------------- */
export function RoleDistributionDonut({
  userCount,
  adminCount,
  loading,
}: {
  userCount: number;
  adminCount: number;
  loading: boolean;
}) {
  const mounted = useMounted();
  const [selectedRole, setSelectedRole] = useState<"all" | "user" | "admin">("all");

  const total = userCount + adminCount;
  const userPct = total > 0 ? Math.round((userCount / total) * 100) : 0;
  const adminPct = total > 0 ? Math.round((adminCount / total) * 100) : 0;

  const chartData = [
    { key: "user", name: "Candidates", value: userCount, color: "#4F46E5" },
    { key: "admin", name: "Administrators", value: adminCount, color: "#F59E0B" },
  ].filter((d) => selectedRole === "all" || d.key === selectedRole);

  const displayedTotal =
    selectedRole === "user" ? userCount : selectedRole === "admin" ? adminCount : total;

  return (
    <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-heading text-base md:text-lg font-semibold text-slate-800">
              Account Role Distribution
            </h3>
            <p className="text-xs text-slate-500">Database role breakdown</p>
          </div>
        </div>
      </div>

      <div className="relative h-[200px] flex items-center justify-center">
        {!mounted || total === 0 ? (
          <div className="w-36 h-36 rounded-full border-[14px] border-slate-100 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-slate-900">{loading ? "…" : 0}</span>
            <span className="text-[10px] font-semibold uppercase text-slate-400">Accounts</span>
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={80}
                  paddingAngle={3}
                  stroke="none"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    `${value} account${Number(value) === 1 ? "" : "s"}`,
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
              <span className="font-heading text-2xl font-bold text-slate-900 leading-none">
                {loading ? "…" : displayedTotal}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mt-1">
                {selectedRole === "all"
                  ? "Accounts"
                  : selectedRole === "user"
                  ? "Candidates"
                  : "Admins"}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Clickable Legend Pills */}
      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setSelectedRole((prev) => (prev === "user" ? "all" : "user"))}
          className={`flex-1 min-w-[130px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between transition ${
            selectedRole === "user"
              ? "bg-indigo-50 border-indigo-300 text-[#4F46E5]"
              : "bg-slate-50/70 border-slate-200/80 text-slate-700 hover:bg-slate-100/70"
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" />
            <span>Candidates</span>
          </span>
          <span className="font-bold">
            {userCount} ({userPct}%)
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedRole((prev) => (prev === "admin" ? "all" : "admin"))}
          className={`flex-1 min-w-[130px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between transition ${
            selectedRole === "admin"
              ? "bg-amber-50 border-amber-300 text-amber-800"
              : "bg-slate-50/70 border-slate-200/80 text-slate-700 hover:bg-slate-100/70"
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Admins</span>
          </span>
          <span className="font-bold">
            {adminCount} ({adminPct}%)
          </span>
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Candidate Target Tracks Breakdown Donut Chart                           */
/* -------------------------------------------------------------------------- */
const TRACK_COLORS = ["#4F46E5", "#7C3AED", "#0EA5E9", "#10B981", "#F59E0B", "#94A3B8"];

export function TargetTracksDonut({ tracks }: { tracks: TargetTrackItem[] }) {
  const mounted = useMounted();
  const total = tracks.reduce((sum, t) => sum + t.value, 0);

  return (
    <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between gap-4">
      <div className="flex items-center gap-2.5">
        <span className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center shrink-0">
          <Compass className="w-4 h-4" />
        </span>
        <div>
          <h3 className="font-heading text-base md:text-lg font-semibold text-slate-800">
            Candidate Target Tracks
          </h3>
          <p className="text-xs text-slate-500">Roles learners prepare for across profiles &amp; sessions</p>
        </div>
      </div>

      {tracks.length === 0 ? (
        <div className="flex-1 min-h-[200px] rounded-xl border border-dashed border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center text-center p-6">
          <Compass className="w-7 h-7 text-slate-300 mb-2" />
          <p className="text-xs font-semibold text-slate-500">No target role data recorded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center flex-1">
          <div className="sm:col-span-6 h-[200px] relative">
            {!mounted ? (
              <div className="w-full h-full animate-pulse rounded-xl bg-slate-50" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={tracks}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {tracks.map((t, idx) => (
                      <Cell key={t.name} fill={TRACK_COLORS[idx % TRACK_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: unknown, name: unknown) => [
                      `${value} (${total > 0 ? Math.round((Number(value) / total) * 100) : 0}%)`,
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
            )}
          </div>

          <div className="sm:col-span-6 space-y-2">
            {tracks.map((t, idx) => {
              const pct = total > 0 ? Math.round((t.value / total) * 100) : 0;
              return (
                <div key={t.name} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: TRACK_COLORS[idx % TRACK_COLORS.length] }}
                    />
                    <span className="font-medium text-slate-700 truncate">{t.name}</span>
                  </div>
                  <span className="font-bold text-slate-900 shrink-0">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Interview Score vs. Resume ATS Distribution Grouped Bar Chart           */
/* -------------------------------------------------------------------------- */
export function InterviewVsAtsBarChart({
  data,
}: {
  data: CategoryComparisonItem[];
}) {
  const mounted = useMounted();
  const hasAnyData = data.some((d) => d.interviewScore > 0 || d.atsScore > 0);

  return (
    <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-heading text-base md:text-lg font-semibold text-slate-800">
              Interview Score vs. Resume ATS Match
            </h3>
            <p className="text-xs text-slate-500">
              Spot where candidates underperform across categories
            </p>
          </div>
        </div>
      </div>

      {!hasAnyData ? (
        <div className="flex-1 min-h-[240px] rounded-xl border border-dashed border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center text-center p-6">
          <Layers className="w-7 h-7 text-slate-300 mb-2" />
          <p className="text-xs font-semibold text-slate-500">
            No interview or ATS evaluation scores recorded yet.
          </p>
        </div>
      ) : !mounted ? (
        <div className="h-[240px] w-full animate-pulse rounded-xl bg-slate-50" />
      ) : (
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="category"
                tick={{ fontSize: 11, fill: "#475569", fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 11, fill: "#64748B", fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                formatter={(value: unknown, name: unknown) => [`${value}%`, String(name)]}
                contentStyle={{
                  borderRadius: "12px",
                  borderColor: "#E2E8F0",
                  fontSize: "12px",
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                iconType="circle"
              />
              <Bar
                dataKey="interviewScore"
                name="Mock Interview Score"
                fill="#4F46E5"
                radius={[6, 6, 0, 0]}
                barSize={22}
              />
              <Bar
                dataKey="atsScore"
                name="Resume ATS Score"
                fill="#F59E0B"
                radius={[6, 6, 0, 0]}
                barSize={22}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Learning Programmes & Resume Skill Gaps Card                            */
/* -------------------------------------------------------------------------- */
export function LearningAndSkillGapsCard({
  learning,
  skillGaps,
}: {
  learning: LearningAdoptionData;
  skillGaps: SkillGapItem[];
}) {
  return (
    <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col justify-between gap-5">
      <div className="flex items-center gap-2.5">
        <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
          <GraduationCap className="w-4 h-4" />
        </span>
        <div>
          <h3 className="font-heading text-base md:text-lg font-semibold text-slate-800">
            Learning Adoption &amp; Resume Skill Gaps
          </h3>
          <p className="text-xs text-slate-500">
            Synced with My Learning syllabi &amp; ATS keyword audits
          </p>
        </div>
      </div>

      {/* Adoption Mini KPIs */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Course Enrollments
          </span>
          <p className="font-heading text-xl font-bold text-[#4F46E5] mt-0.5">
            {learning.totalEnrollments}
          </p>
          <span className="text-[10px] font-medium text-slate-500">
            Across {learning.activeCoursesCount} active courses
          </span>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Topics Completed
          </span>
          <p className="font-heading text-xl font-bold text-emerald-600 mt-0.5">
            {learning.totalTopicsCompleted}
          </p>
          <span className="text-[10px] font-medium text-slate-500">
            Of {learning.totalCurriculumModules} syllabus topics
          </span>
        </div>
      </div>

      {/* Most Popular Course */}
      {learning.mostPopularCourse && (
        <div className="rounded-xl bg-indigo-50/60 border border-indigo-200/80 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Award className="w-4 h-4 text-[#4F46E5] shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#4F46E5]">
                Most Popular Course
              </p>
              <p className="text-xs font-semibold text-slate-900 truncate">
                {learning.mostPopularCourse.title}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#4F46E5] border border-indigo-200 shrink-0">
            {learning.mostPopularCourse.enrollments} enrolled
          </span>
        </div>
      )}

      {/* Top Platform-Wide Resume Skill Gaps */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Top Platform-Wide Skill Gaps
          </span>
          <span className="text-[10px] font-medium text-slate-400">From ATS scans</span>
        </div>

        {skillGaps.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
            No missing skill gaps recorded in ATS scans yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {skillGaps.slice(0, 5).map((gap) => (
              <div key={gap.skill} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 truncate pr-2">{gap.skill}</span>
                  <span className="text-[11px] font-bold text-amber-700 shrink-0">
                    {gap.count} scan{gap.count === 1 ? "" : "s"} ({gap.pct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${Math.max(gap.pct, 8)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-[#4F46E5] transition-all duration-500"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Structured Filterable Recent Platform Activity Stream                   */
/* -------------------------------------------------------------------------- */
type ActivityFilter = "all" | "session" | "resume" | "enrollment" | "admin";

const EVENT_BADGES: Record<
  AdminActivityEntry["type"],
  { label: string; style: string; icon: typeof Sparkles }
> = {
  session: {
    label: "Interview",
    style: "bg-indigo-50 text-[#4F46E5] border-indigo-200",
    icon: Sparkles,
  },
  resume: {
    label: "ATS Check",
    style: "bg-amber-50 text-amber-700 border-amber-200",
    icon: FileSearch,
  },
  enrollment: {
    label: "Course",
    style: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: BookOpen,
  },
  admin: {
    label: "Admin",
    style: "bg-violet-50 text-violet-700 border-violet-200",
    icon: ShieldCheck,
  },
  user: {
    label: "Account",
    style: "bg-sky-50 text-sky-700 border-sky-200",
    icon: Users,
  },
};

export function AdminActivityStream({
  activities,
  loading,
  searchQuery,
}: {
  activities: AdminActivityEntry[];
  loading: boolean;
  searchQuery: string;
}) {
  const [filter, setFilter] = useState<ActivityFilter>("all");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activities.filter((item) => {
      if (filter !== "all" && item.type !== filter) return false;
      if (!q) return true;
      return (
        item.actorName.toLowerCase().includes(q) ||
        item.text.toLowerCase().includes(q)
      );
    });
  }, [activities, filter, searchQuery]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-heading text-base md:text-lg font-semibold text-slate-800">
              Recent Platform Activity
            </h3>
            <p className="text-xs text-slate-500">
              Chronological stream of learner interviews, ATS scans, enrollments, and admin actions
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/80 self-start lg:self-auto">
          {(
            [
              { id: "all", label: "All Activity" },
              { id: "session", label: "Interviews" },
              { id: "resume", label: "ATS Checks" },
              { id: "enrollment", label: "Course Enrollments" },
              { id: "admin", label: "Admin Actions" },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition ${
                  active
                    ? "bg-[#4F46E5] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2.5 animate-pulse">
          <div className="h-14 rounded-xl bg-slate-50" />
          <div className="h-14 rounded-xl bg-slate-50" />
          <div className="h-14 rounded-xl bg-slate-50" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-10 text-center text-xs font-medium text-slate-400">
          <CheckCircle2 className="w-7 h-7 text-slate-300 mx-auto mb-2" />
          <span>No matching activity events recorded yet.</span>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {filtered.slice(0, 12).map((act) => {
            const badge = EVENT_BADGES[act.type] || EVENT_BADGES.user;
            const BadgeIcon = badge.icon;
            return (
              <div
                key={act.id}
                className="py-3 px-2 -mx-2 rounded-xl hover:bg-slate-50/80 transition flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 font-bold text-xs flex items-center justify-center shrink-0">
                    {act.actorInitials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-900 capitalize">
                        {act.actorName}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.style}`}
                      >
                        <BadgeIcon className="w-2.5 h-2.5" />
                        <span>{badge.label}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 truncate mt-0.5">{act.text}</p>
                  </div>
                </div>

                <span className="text-[11px] font-medium text-slate-400 shrink-0">
                  {act.timeAgo}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
