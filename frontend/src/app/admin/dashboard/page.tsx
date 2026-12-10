"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Users,
  UserCheck,
  BookOpen,
  TrendingUp,
  Activity,
  CheckCircle2,
  RefreshCw,
  AlertTriangle,
  GraduationCap,
  FileSearch,
  Sparkles,
  CheckSquare,
} from "lucide-react";

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalPrograms: number;
  activePrograms: number;
  totalEnrollments: number;
  completedModules: number;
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
  recentActivity: Array<{
    id: string;
    text: string;
    timeAgo: string;
    type?: "session" | "enrollment" | "module" | "resume" | "user" | "admin";
  }>;
}

const INITIAL_STATS: AdminStats = {
  totalUsers: 0,
  activeUsers: 0,
  totalPrograms: 0,
  activePrograms: 0,
  totalEnrollments: 0,
  completedModules: 0,
  totalAssessments: 0,
  completedAssessments: 0,
  totalResumeAnalyses: 0,
  avgAtsScore: 0,
  avgPerformance: 0,
  avgCompletionRate: 0,
  roleDistribution: { user: 0, admin: 0 },
  dailyRegistrations: new Array(30).fill(0),
  recentActivity: [],
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats>(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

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

      setStats({
        totalUsers: data.stats.totalUsers || 0,
        activeUsers: data.stats.activeUsers || 0,
        totalPrograms: data.stats.totalPrograms || 0,
        activePrograms: data.stats.activePrograms || 0,
        totalEnrollments: data.stats.totalEnrollments || 0,
        completedModules: data.stats.completedModules || 0,
        totalAssessments: data.stats.totalAssessments || 0,
        completedAssessments: data.stats.completedAssessments || 0,
        totalResumeAnalyses: data.stats.totalResumeAnalyses || 0,
        avgAtsScore: data.stats.avgAtsScore || 0,
        avgPerformance: data.stats.avgPerformance || 0,
        avgCompletionRate: data.stats.avgCompletionRate || 0,
        roleDistribution: data.stats.roleDistribution || { user: 0, admin: 0 },
        dailyRegistrations: data.stats.dailyRegistrations || new Array(30).fill(0),
        recentActivity: data.stats.recentActivity || [],
      });
      setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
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

    const interval = setInterval(() => fetchStats(true), 30000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(interval);
    };
  }, [fetchStats]);

  const totalAccounts = stats.roleDistribution.user + stats.roleDistribution.admin;
  const userPct = totalAccounts > 0 ? Math.round((stats.roleDistribution.user / totalAccounts) * 100) : 0;
  const adminPct = totalAccounts > 0 ? Math.round((stats.roleDistribution.admin / totalAccounts) * 100) : 0;
  const maxRegs = Math.max(...stats.dailyRegistrations, 1);

  return (
    <div className="min-h-full p-4 sm:p-6 flex flex-col gap-5 font-sans">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-xl font-black text-[#1E2544]">Overview</h1>
          <p className="text-xs font-semibold text-[#64748B] mt-0.5">
            Real-time platform statistics synced from student activity, programmes, interviews, and resume checks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {lastUpdated && !loading && (
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
              Live Synced · {lastUpdated}
            </span>
          )}
          <button
            type="button"
            onClick={() => fetchStats(true)}
            disabled={loading || refreshing}
            className="text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs flex items-center gap-1.5 transition disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading || refreshing ? "animate-spin text-blue-600" : "text-slate-500"}`} />
            <span>{loading ? "Loading Metrics…" : refreshing ? "Refreshing…" : "Refresh Metrics"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchStats(true)}
            className="px-3 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 transition shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Row 1: 4 Primary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <div className="bg-white rounded-2xl border border-gray-200/80 p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
              Total Users
            </span>
            <p className="text-2xl font-black text-[#1E2544] mt-0.5">
              {loading ? "…" : stats.totalUsers.toLocaleString()}
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
              Active Users (30d)
            </span>
            <p className="text-2xl font-black text-[#1E2544] mt-0.5">
              {loading ? "…" : stats.activeUsers.toLocaleString()}
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <UserCheck className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
              Total Programs
            </span>
            <p className="text-2xl font-black text-[#1E2544] mt-0.5">
              {loading ? "…" : stats.totalPrograms}
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
              Completion Rate
            </span>
            <p className="text-2xl font-black text-[#1E2544] mt-0.5">
              {loading ? "…" : `${stats.avgCompletionRate}%`}
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Row 1B: Live Student Dashboard Activity Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <div className="bg-white rounded-2xl border border-blue-200/70 p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Programme Enrolments
            </span>
            <p className="text-xl font-black text-blue-700 mt-0.5">
              {loading ? "…" : stats.totalEnrollments.toLocaleString()}
            </p>
            <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
              {stats.activePrograms} active programmes
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <GraduationCap className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-200/70 p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Modules Completed
            </span>
            <p className="text-xl font-black text-emerald-700 mt-0.5">
              {loading ? "…" : stats.completedModules.toLocaleString()}
            </p>
            <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
              Across student learning paths
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckSquare className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-indigo-200/70 p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Mock Interviews
            </span>
            <p className="text-xl font-black text-indigo-700 mt-0.5">
              {loading ? "…" : stats.totalAssessments.toLocaleString()}
            </p>
            <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
              {stats.completedAssessments} completed · {stats.avgPerformance}% avg
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200/70 p-3.5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Resume ATS Checks
            </span>
            <p className="text-xl font-black text-amber-700 mt-0.5">
              {loading ? "…" : stats.totalResumeAnalyses.toLocaleString()}
            </p>
            <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
              Avg ATS Score: {stats.avgAtsScore}%
            </p>
          </div>
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <FileSearch className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Row 2: User Registrations + Role Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* User Registrations Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200/80 p-4 shadow-xs flex flex-col justify-between min-h-[220px]">
          <div className="flex items-center justify-between mb-2 shrink-0">
            <div>
              <h2 className="text-xs font-black text-[#1E2544]">User Registrations</h2>
              <p className="text-[10px] text-gray-400">Daily signups recorded in database (last 30 days)</p>
            </div>
            <span className="text-[10px] font-extrabold text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-lg">
              Last 30 days
            </span>
          </div>

          <div className="flex-1 flex items-end justify-between gap-1.5 pt-4 px-1 border-b border-gray-100 min-h-[120px]">
            {stats.dailyRegistrations.map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-0.5 group relative h-full justify-end">
                <div
                  style={{ height: `${val > 0 ? Math.max((val / maxRegs) * 100, 15) : 5}%` }}
                  className={`w-full rounded-t transition-all duration-200 ${
                    val > 0 ? "bg-[#2563EB] group-hover:bg-indigo-600" : "bg-gray-100"
                  }`}
                  title={`Day ${i + 1}: ${val} signups`}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[10px] font-bold text-gray-400 mt-2 shrink-0">
            <span>30 days ago</span>
            <span>15 days ago</span>
            <span>Today</span>
          </div>
        </div>

        {/* Role Distribution Chart */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-xs flex flex-col justify-between overflow-hidden">
          <div className="shrink-0">
            <h2 className="text-xs font-black text-[#1E2544]">Role Distribution</h2>
            <p className="text-[10px] text-gray-400">Database user role breakdown</p>
          </div>

          {/* Dynamic Conic Donut */}
          <div className="my-auto py-2 flex justify-center relative">
            <div
              className="w-28 h-28 rounded-full flex items-center justify-center shadow-xs relative"
              style={{
                background:
                  totalAccounts > 0
                    ? `conic-gradient(#2563EB 0% ${userPct}%, #F97316 ${userPct}% 100%)`
                    : "#E2E8F0",
              }}
            >
              <div className="w-20 h-20 rounded-full bg-white flex flex-col items-center justify-center">
                <p className="text-base font-black text-[#1E2544] leading-none">
                  {loading ? "…" : stats.totalUsers}
                </p>
                <p className="text-[9px] font-extrabold text-gray-400 uppercase mt-1">Accounts</p>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="space-y-1.5 pt-2 border-t border-gray-100 text-[11px] font-bold shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                <span className="text-gray-700">Candidates (Users)</span>
              </div>
              <span className="text-[#1E2544]">
                {stats.roleDistribution.user} ({userPct}%)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F97316]" />
                <span className="text-gray-700">Administrators</span>
              </div>
              <span className="text-[#1E2544]">
                {stats.roleDistribution.admin} ({adminPct}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Live Student & Platform Activity Feed */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-3.5 shadow-xs shrink-0">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-xs font-black text-[#1E2544] uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Recent Platform Activity (Live Student & Admin Feed)</span>
          </h2>
          <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Supabase DB Connected</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-semibold text-gray-600">
          {loading ? (
            <div className="col-span-3 text-center py-3 text-slate-400 text-xs font-medium">
              Loading recent student and admin events from Supabase…
            </div>
          ) : stats.recentActivity.length === 0 ? (
            <div className="col-span-3 text-center py-3 text-slate-400 text-xs font-normal">
              No recent activity recorded in database.
            </div>
          ) : (
            stats.recentActivity.map((act) => (
              <div
                key={act.id}
                className="bg-gray-50/80 rounded-xl p-2.5 border border-gray-200/80 flex items-center justify-between gap-2"
              >
                <span className="truncate" title={act.text}>
                  {act.text}
                </span>
                <span className="text-[10px] text-gray-400 shrink-0">{act.timeAgo}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
