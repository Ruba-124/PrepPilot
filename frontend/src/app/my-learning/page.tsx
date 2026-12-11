"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { createSupabaseClient } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";
import {
  PageHeader,
  ScrollSection,
  SmoothScrollShell,
} from "@/components/MotionPrimitives";
import { CourseSyllabusDrawer } from "@/components/my-learning/CourseSyllabusDrawer";
import { ExternalCourseCard } from "@/components/my-learning/ExternalCourseCard";
import {
  computeRemainingMinutes,
  formatRemainingTimeLabel,
  type CuratedProgram,
  type ProgrammesResponse,
  type ResumeContextInfo,
} from "@/components/my-learning/types";
import {
  loadExternalTrackingMap,
  loadSavedExternalIds,
  rankExternalCourses,
  saveExternalTrackingStatus,
  toggleSavedExternalId,
  type ExternalTrackingMap,
  type ExternalTrackingStatus,
} from "@/lib/external-courses";
import {
  Search,
  Sparkles,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Filter,
  Award,
  X,
  PlayCircle,
  GraduationCap,
  Compass,
  FileSearch,
  AlertCircle,
  Loader2,
  Globe,
  Star,
} from "lucide-react";

type LearningTab = "curated" | "external";
type CategoryFilter =
  | "All"
  | "Enrolled"
  | "Recommended for Resume"
  | "Technical"
  | "System Design"
  | "Behavioral"
  | "Saved";

const FILTER_PILLS: CategoryFilter[] = [
  "All",
  "Enrolled",
  "Recommended for Resume",
  "Technical",
  "System Design",
  "Behavioral",
  "Saved",
];

const DOMAIN_THEMES: Record<string, { bg: string; text: string; border: string }> = {
  "System Architecture": {
    bg: "bg-indigo-50",
    text: "text-[#4F46E5]",
    border: "border-indigo-200",
  },
  "Backend Engineering": {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
  },
  "AI / ML Engineering": {
    bg: "bg-violet-50",
    text: "text-violet-700",
    border: "border-violet-200",
  },
  "Frontend Engineering": {
    bg: "bg-sky-50",
    text: "text-sky-700",
    border: "border-sky-200",
  },
  "Cloud & Security": {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
  },
  "Core CS & Algorithms": {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200",
  },
};

function formatDisplayName(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return "Learner";
  return cleaned
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function matchesProgramCategory(prog: CuratedProgram, filter: CategoryFilter): boolean {
  if (filter === "All") return true;
  if (filter === "Enrolled") return prog.isEnrolled;
  if (filter === "Recommended for Resume") return prog.isRecommended;
  if (filter === "Saved") return false;

  const haystack = `${prog.domain} ${prog.category} ${prog.title} ${prog.description}`.toLowerCase();
  if (filter === "System Design") {
    return /system|distributed|architecture|scalab|microservice/i.test(haystack);
  }
  if (filter === "Behavioral") {
    return /behavioral|communication|leadership|star|hr|soft skill/i.test(haystack);
  }
  if (filter === "Technical") {
    return /backend|frontend|ai|ml|cloud|security|algorithm|data structure|postgres|react|next|node/i.test(
      haystack
    );
  }
  return true;
}

export default function MyLearningPage() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [payload, setPayload] = useState<ProgrammesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [activeTab, setActiveTab] = useState<LearningTab>("curated");
  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<CategoryFilter>("All");

  // Drawer & optimistic mutation tracking
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [defaultPathId, setDefaultPathId] = useState<string | null>(null);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [savingModuleIds, setSavingModuleIds] = useState<Set<string>>(new Set());

  // Track B personal status & Saved queue tracking
  const [externalStatusMap, setExternalStatusMap] = useState<ExternalTrackingMap>({});
  const [savedExternalIds, setSavedExternalIds] = useState<string[]>([]);
  const [clientName, setClientName] = useState<string | null>(null);
  const [clientRole, setClientRole] = useState<string>("user");

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  const fetchProgrammes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/user/programmes", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || "Failed to load learning programmes.");
        return;
      }
      setPayload(json);
    } catch (err) {
      console.warn("Failed to fetch programmes:", err);
      setError("Network error loading your learning hub.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchProgrammes();
  }, [fetchProgrammes]);

  useEffect(() => {
    try {
      const cookieEntry = document.cookie
        .split("; ")
        .find((row) => row.startsWith("cc_session=") || row.startsWith("mock_user_session="));
      if (cookieEntry) {
        const raw = cookieEntry.slice(cookieEntry.indexOf("=") + 1);
        const parsed = JSON.parse(decodeURIComponent(raw));
        if (parsed?.role) setClientRole(String(parsed.role));
        if (parsed?.full_name && parsed.full_name !== "Candidate") {
          setClientName(parsed.full_name);
        } else if (parsed?.user_metadata?.full_name) {
          setClientName(parsed.user_metadata.full_name);
        }
      }
    } catch {
      // ignore cookie error
    }
  }, []);

  useEffect(() => {
    const uid = payload?.user?.id;
    setExternalStatusMap(loadExternalTrackingMap(uid));
    setSavedExternalIds(loadSavedExternalIds(uid));
  }, [payload?.user?.id]);

  async function handleSignOut() {
    try {
      await fetch("/api/auth/signout", { method: "POST" });
    } catch (e) {
      console.warn("Signout warning:", e);
    }
    const supabase = createSupabaseClient();
    await supabase.auth.signOut();
    router.push("/role-selection");
  }

  async function handleEnroll(programId: string) {
    setEnrollingId(programId);
    try {
      const res = await fetch("/api/user/programmes/enrol", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast("error", json.error || "Could not enrol in course.");
        return;
      }

      setPayload((prev) => {
        if (!prev) return prev;
        const updatedPrograms = prev.availablePrograms.map((p) =>
          p.id === programId
            ? {
                ...p,
                isEnrolled: true,
                enrollmentStatus: json.enrollment?.status || "enrolled",
              }
            : p
        );
        const enrolledPrograms = updatedPrograms.filter((p) => p.isEnrolled);
        return {
          ...prev,
          availablePrograms: updatedPrograms,
          enrolledPrograms,
          stats: {
            ...prev.stats,
            enrolledCount: enrolledPrograms.length,
          },
        };
      });

      showToast("success", json.message || "Enrolled in course!");
    } catch {
      showToast("error", "Network error enrolling in course.");
    } finally {
      setEnrollingId(null);
    }
  }

  function applyOptimisticModuleToggle(
    prev: ProgrammesResponse,
    moduleId: string,
    nextCompleted: boolean
  ): ProgrammesResponse {
    const updatedPrograms = prev.availablePrograms.map((prog) => {
      let progTouchesModule = false;
      const updatedPaths = prog.learningPaths.map((lp) => {
        let pathTouches = false;
        const updatedMods = lp.modules.map((m) => {
          if (m.id !== moduleId) return m;
          pathTouches = true;
          progTouchesModule = true;
          return {
            ...m,
            isCompleted: nextCompleted,
            completionDate: nextCompleted ? new Date().toISOString() : null,
          };
        });
        if (!pathTouches) return lp;
        const completedCount = updatedMods.filter((m) => m.isCompleted).length;
        const progress =
          updatedMods.length > 0 ? Math.round((completedCount / updatedMods.length) * 100) : 0;
        return {
          ...lp,
          modules: updatedMods,
          completedCount,
          progress,
        };
      });

      if (!progTouchesModule) return prog;
      const totalMods = updatedPaths.reduce((s, lp) => s + lp.modulesCount, 0);
      const completedMods = updatedPaths.reduce((s, lp) => s + lp.completedCount, 0);
      const progProgress = totalMods > 0 ? Math.round((completedMods / totalMods) * 100) : 0;

      return {
        ...prog,
        isEnrolled: true,
        enrollmentStatus:
          progProgress === 100 ? "completed" : progProgress > 0 ? "in_progress" : "enrolled",
        learningPaths: updatedPaths,
        totalModulesCount: totalMods,
        completedModulesCount: completedMods,
        progress: progProgress,
      };
    });

    const enrolledPrograms = updatedPrograms.filter((p) => p.isEnrolled);
    const totalModules = updatedPrograms.reduce((s, p) => s + p.totalModulesCount, 0);
    const completedModules = updatedPrograms.reduce((s, p) => s + p.completedModulesCount, 0);
    const enrolledTotal = enrolledPrograms.reduce((s, p) => s + p.totalModulesCount, 0);
    const enrolledCompleted = enrolledPrograms.reduce((s, p) => s + p.completedModulesCount, 0);

    const overallProgress =
      enrolledTotal > 0
        ? Math.round((enrolledCompleted / enrolledTotal) * 100)
        : totalModules > 0
        ? Math.round((completedModules / totalModules) * 100)
        : 0;

    return {
      ...prev,
      availablePrograms: updatedPrograms,
      enrolledPrograms,
      stats: {
        ...prev.stats,
        enrolledCount: enrolledPrograms.length,
        totalModules,
        completedModules,
        enrolledTotalModules: enrolledTotal,
        enrolledCompletedModules: enrolledCompleted,
        overallProgress,
      },
    };
  }

  async function handleToggleModule(moduleId: string, nextCompleted: boolean) {
    if (!payload) return;

    const snapshot = payload;
    const optimisticNext = applyOptimisticModuleToggle(payload, moduleId, nextCompleted);
    setPayload(optimisticNext);
    setSavingModuleIds((prev) => new Set(prev).add(moduleId));

    try {
      const res = await fetch("/api/user/modules/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moduleId, completed: nextCompleted }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setPayload(snapshot);
        showToast("error", json.error || "Failed to save module progress.");
        return;
      }

      const overallPct = optimisticNext.stats.overallProgress;
      showToast(
        "success",
        nextCompleted
          ? `Topic completed! Overall progress updated to ${overallPct}%`
          : `Topic unmarked. Overall progress updated to ${overallPct}%`
      );
    } catch {
      setPayload(snapshot);
      showToast("error", "Network error saving module progress.");
    } finally {
      setSavingModuleIds((prev) => {
        const next = new Set(prev);
        next.delete(moduleId);
        return next;
      });
    }
  }

  function handleOpenSyllabus(programId: string, pathId?: string) {
    setSelectedProgramId(programId);
    setDefaultPathId(pathId || null);
  }

  function handleExternalStatusChange(courseId: string, nextStatus: ExternalTrackingStatus) {
    const updated = saveExternalTrackingStatus(courseId, nextStatus, payload?.user?.id);
    setExternalStatusMap(updated);
  }

  function handleToggleSaveExternal(courseId: string) {
    const nextIds = toggleSavedExternalId(courseId, payload?.user?.id);
    setSavedExternalIds(nextIds);
    const added = nextIds.includes(courseId);
    showToast("success", added ? "Course saved to your queue!" : "Removed from Saved queue.");
  }

  const rawName =
    (payload?.user?.fullName && payload.user.fullName !== "Candidate"
      ? payload.user.fullName
      : null) ||
    clientName ||
    "Learner";
  const fullName = formatDisplayName(rawName);

  const initials =
    fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "LN";

  const resumeContext: ResumeContextInfo = payload?.resumeContext || {
    hasResume: false,
    targetRole: payload?.user?.targetRole || "Full-Stack Engineer",
    atsScore: null,
    fileName: null,
    lastAnalyzedAt: null,
    skillGaps: [],
    detectedSkills: [],
  };

  const programs = payload?.availablePrograms || [];
  const selectedProgram = useMemo(
    () => programs.find((p) => p.id === selectedProgramId) || null,
    [programs, selectedProgramId]
  );

  const normalizedQuery = search.trim().toLowerCase();

  const filteredCuratedPrograms = useMemo(() => {
    return programs.filter((prog) => {
      const matchesFilter = matchesProgramCategory(prog, selectedFilter);
      if (!matchesFilter) return false;
      if (!normalizedQuery) return true;

      return (
        prog.title.toLowerCase().includes(normalizedQuery) ||
        prog.description.toLowerCase().includes(normalizedQuery) ||
        prog.domain.toLowerCase().includes(normalizedQuery) ||
        prog.skillTags.some((t) => t.toLowerCase().includes(normalizedQuery)) ||
        prog.learningPaths.some(
          (lp) =>
            lp.title.toLowerCase().includes(normalizedQuery) ||
            lp.modules.some((m) => m.title.toLowerCase().includes(normalizedQuery))
        )
      );
    });
  }, [programs, selectedFilter, normalizedQuery]);

  const rankedExternalCourses = useMemo(
    () => rankExternalCourses(resumeContext, payload?.externalCourses),
    [resumeContext, payload?.externalCourses]
  );

  const filteredExternalCourses = useMemo(() => {
    return rankedExternalCourses.filter((course) => {
      if (selectedFilter === "Saved") {
        if (!savedExternalIds.includes(course.id)) return false;
      } else if (selectedFilter === "Enrolled") {
        const st = externalStatusMap[course.id];
        if (!st || st === "none") return false;
      } else if (selectedFilter === "Recommended for Resume") {
        if (!course.isRecommended) return false;
      } else if (selectedFilter !== "All") {
        if (course.category !== selectedFilter) return false;
      }

      if (!normalizedQuery) return true;
      return (
        course.title.toLowerCase().includes(normalizedQuery) ||
        course.description.toLowerCase().includes(normalizedQuery) ||
        course.platform.toLowerCase().includes(normalizedQuery) ||
        course.skills.some((s) => s.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [
    rankedExternalCourses,
    selectedFilter,
    savedExternalIds,
    externalStatusMap,
    normalizedQuery,
  ]);

  const stats = payload?.stats || {
    totalPrograms: 0,
    enrolledCount: 0,
    totalPaths: 0,
    totalModules: 0,
    completedModules: 0,
    enrolledTotalModules: 0,
    enrolledCompletedModules: 0,
    overallProgress: 0,
  };

  return (
    <SmoothScrollShell>
      <div className="min-h-screen bg-[#F8FAFC] font-sans text-[#0F172A] flex flex-col lg:flex-row">
        {/* Left Sidebar */}
        <StudentSidebar
          fullName={fullName}
          targetRole={resumeContext.targetRole}
          userRole={clientRole}
          onSignOut={handleSignOut}
        />

        {/* Main Container */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen bg-[#F8FAFC]">
          {/* Top Header */}
          <header className="h-14 lg:h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3 shrink-0 relative lg:sticky lg:top-0 z-10">
          <div className="relative flex-1 lg:max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses, skills, modules..."
              aria-label="Search courses, skills, and modules"
              className="w-full rounded-xl bg-slate-50/80 border border-slate-200 pl-9 pr-8 py-1.5 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:border-[#4F46E5] focus:outline-none transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700"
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

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 md:py-8 bg-[#F8FAFC] flex flex-col gap-6 max-w-7xl mx-auto w-full min-w-0">
          {/* Micro-Celebration Toast Banner */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-[60] rounded-xl px-4 py-2.5 text-xs font-extrabold shadow-lg border flex items-center gap-2 ${
                  toast.type === "success"
                    ? "bg-emerald-600 text-white border-emerald-700"
                    : "bg-rose-600 text-white border-rose-700"
                }`}
              >
                {toast.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{toast.text}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Page Header */}
          <PageHeader
            badge={
              <>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#4F46E5] bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                  PERSONALIZED LEARNING HUB
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Synced with Supabase PostgreSQL
                </span>
              </>
            }
            title="My Learning & Skill Gap Roadmaps"
            subtitle="Curated PrepPilot syllabi and external courses aligned with your resume gaps and interview track."
            rightSlot={
              payload?.nextPendingModule ? (
                <button
                  type="button"
                  onClick={() =>
                    handleOpenSyllabus(
                      payload.nextPendingModule!.programId,
                      payload.nextPendingModule!.pathId
                    )
                  }
                  className="bg-gradient-to-r from-[#312E81] to-[#4F46E5] hover:from-[#3730A3] hover:to-indigo-700 text-white rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center gap-2 shadow-card transition"
                >
                  <PlayCircle className="w-4 h-4 text-indigo-200 shrink-0" />
                  <span className="truncate max-w-[220px]">
                    Resume: {payload.nextPendingModule.title}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              ) : null
            }
          />

          {/* Compact Resume & Role-Aware Recommendation Banner */}
          <ScrollSection immediate className="rounded-2xl bg-white border border-indigo-200/80 px-5 py-4 shadow-card">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] border border-indigo-200">
                    <Sparkles className="w-3 h-3" />
                    Recommended for Your Resume &amp; Role
                  </span>
                  <span className="text-[11px] font-extrabold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                    Target Role: {resumeContext.targetRole}
                  </span>
                  {resumeContext.atsScore != null && (
                    <span
                      className={`text-[11px] font-black px-2.5 py-0.5 rounded-lg border ${
                        resumeContext.atsScore >= 75
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : resumeContext.atsScore >= 40
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      Resume ATS: {resumeContext.atsScore}%
                    </span>
                  )}
                </div>

                {resumeContext.hasResume ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-slate-600 mr-1">
                      {resumeContext.skillGaps.length > 0
                        ? "Skill gaps:"
                        : `Aligned to ${resumeContext.fileName || "your resume"}`}
                    </span>
                    {resumeContext.skillGaps.map((gap) => (
                      <button
                        key={gap}
                        type="button"
                        onClick={() => setSearch(gap)}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition"
                      >
                        {gap}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] font-medium text-slate-600">
                    No resume ATS scan detected yet — recommending tracks for{" "}
                    <strong className="text-slate-900">{resumeContext.targetRole}</strong>.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedFilter((prev) =>
                      prev === "Recommended for Resume" ? "All" : "Recommended for Resume"
                    )
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition inline-flex items-center gap-1.5 ${
                    selectedFilter === "Recommended for Resume"
                      ? "bg-[#4F46E5] text-white border-[#4F46E5] shadow-xs"
                      : "bg-indigo-50 text-[#4F46E5] border-indigo-200 hover:bg-indigo-100"
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>
                    {selectedFilter === "Recommended for Resume"
                      ? "Showing Recommended"
                      : "Filter Recommended"}
                  </span>
                </button>

                <Link
                  href="/dashboard/resume-analyzer"
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition inline-flex items-center gap-1.5 ${
                    !resumeContext.hasResume
                      ? "bg-slate-900 hover:bg-slate-800 text-white shadow-xs"
                      : "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200"
                  }`}
                >
                  <FileSearch className={`w-3.5 h-3.5 ${resumeContext.hasResume ? "text-[#4F46E5]" : ""}`} />
                  <span>
                    {resumeContext.hasResume ? "Re-Analyze Resume" : "Upload Resume →"}
                  </span>
                </Link>
              </div>
            </div>
          </ScrollSection>

          {/* Error Banner */}
          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-bold text-red-700 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={fetchProgrammes}
                className="px-3 py-1 rounded-xl bg-white border border-red-200 text-red-700 hover:bg-red-100 transition shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {/* Compact KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
            <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Enrolled Courses
                </p>
                <p className="text-xl font-black text-slate-900 mt-0.5">
                  {stats.enrolledCount}{" "}
                  <span className="text-xs font-bold text-slate-400">
                    / {stats.totalPrograms}
                  </span>
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Study Roadmaps
                </p>
                <p className="text-xl font-black text-violet-600 mt-0.5">
                  {stats.totalPaths} <span className="text-xs font-bold text-slate-400">Paths</span>
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Topics Completed
                </p>
                <p className="text-xl font-black text-emerald-600 mt-0.5">
                  {stats.completedModules} / {stats.totalModules}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Overall Progress
                </p>
                <p className="text-xl font-black text-[#4F46E5] mt-0.5">
                  {stats.overallProgress}%
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* DUAL-TRACK TABS WITH SLIDING PILL + CATEGORY FILTER PILLS */}
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200 pb-2.5">
              {/* Tab Switcher with layoutId="learningTabPill" */}
              <div className="w-full sm:w-auto flex flex-wrap bg-white p-1 rounded-2xl border border-slate-200 shadow-xs self-start relative">
                {(
                  [
                    {
                      id: "curated",
                      label: "PrepPilot Curated Courses",
                      count: filteredCuratedPrograms.length,
                      icon: BookOpen,
                    },
                    {
                      id: "external",
                      label: "External Role Courses & Resources",
                      count: filteredExternalCourses.length,
                      icon: Globe,
                    },
                  ] as const
                ).map((tab) => {
                  const isActive = activeTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative px-4 py-2 rounded-xl text-xs font-extrabold transition-colors flex items-center gap-2 z-10 ${
                        isActive ? "text-white" : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="learningTabPill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-[#4F46E5] shadow-xs -z-10"
                        />
                      )}
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <span className="text-[11px] font-semibold text-slate-400">
                {activeTab === "curated"
                  ? "Built-in syllabus with live Supabase progress tracking"
                  : "External courses curated for your resume gaps & role"}
              </span>
            </div>

            {/* Category Filter Pills (including Saved queue pill) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3" /> Filter:
              </span>
              {FILTER_PILLS.map((pill) => {
                const active = selectedFilter === pill;
                const isSavedPill = pill === "Saved";
                return (
                  <button
                    key={pill}
                    type="button"
                    onClick={() => {
                      setSelectedFilter(pill);
                      if (isSavedPill && activeTab !== "external") {
                        setActiveTab("external");
                      }
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 ${
                      active
                        ? "bg-[#4F46E5] text-white shadow-xs"
                        : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/80"
                    }`}
                  >
                    {isSavedPill && (
                      <Star
                        className={`w-3 h-3 ${
                          active ? "fill-amber-300 text-amber-300" : "text-amber-500"
                        }`}
                      />
                    )}
                    <span>{pill}</span>
                    {isSavedPill && savedExternalIds.length > 0 && (
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {savedExternalIds.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Loading Skeleton */}
          {loading && !payload && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-pulse">
              <div className="h-64 rounded-2xl bg-white border border-slate-200" />
              <div className="h-64 rounded-2xl bg-white border border-slate-200" />
            </div>
          )}

          {/* ANIMATED TAB & FILTER CONTENT */}
          {!loading && (
            <AnimatePresence mode="wait">
              {activeTab === "curated" ? (
                <motion.section
                  key={`curated-${selectedFilter}-${normalizedQuery}`}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4"
                >
                  {filteredCuratedPrograms.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center flex flex-col items-center justify-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <p className="text-xs font-semibold text-slate-500">
                        No PrepPilot curated courses match your current search or filter.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setSelectedFilter("All");
                        }}
                        className="px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-xs font-black transition shadow-xs"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                      {filteredCuratedPrograms.map((prog, idx) => {
                        const theme = DOMAIN_THEMES[prog.domain] || {
                          bg: "bg-slate-100",
                          text: "text-slate-700",
                          border: "border-slate-200",
                        };
                        const isEnrolling = enrollingId === prog.id;
                        const remainingLabel = formatRemainingTimeLabel(
                          computeRemainingMinutes(prog),
                          prog.totalModulesCount
                        );

                        return (
                          <motion.div
                            key={prog.id}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{
                              duration: 0.45,
                              delay: prefersReducedMotion ? 0 : Math.min(idx * 0.07, 0.35),
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="h-full"
                          >
                            <div className="h-full bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-all flex flex-col justify-between gap-4">
                              <div className="space-y-3">
                                {/* Top Badges Row */}
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span
                                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg border ${theme.bg} ${theme.text} ${theme.border}`}
                                    >
                                      {prog.domain}
                                    </span>
                                    {prog.isRecommended && (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-lg bg-violet-50 text-violet-700 border border-violet-200">
                                        <Sparkles className="w-2.5 h-2.5" />
                                        Recommended for You
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 border border-slate-200">
                                      {prog.difficultyLevel}
                                    </span>
                                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg bg-indigo-50 text-[#4F46E5] border border-indigo-200/80 inline-flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {remainingLabel}
                                    </span>
                                  </div>
                                </div>

                                {/* Title & Recommendation Reason */}
                                <div>
                                  <h3
                                    onClick={() => handleOpenSyllabus(prog.id)}
                                    className="font-heading text-base md:text-lg font-semibold text-slate-800 hover:text-[#4F46E5] cursor-pointer transition leading-snug"
                                  >
                                    {prog.title}
                                  </h3>
                                  {prog.recommendationReason && (
                                    <p className="text-[11px] font-bold text-[#4F46E5] mt-1">
                                      ★ {prog.recommendationReason}
                                    </p>
                                  )}
                                  <p className="text-xs font-medium text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                    {prog.description}
                                  </p>
                                </div>

                                {/* Skill Tags */}
                                {prog.skillTags.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {prog.skillTags.map((tag) => (
                                      <span
                                        key={tag}
                                        className="text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-200/80 px-2 py-0.5 rounded-md"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}

                                {/* Smooth Animated Progress Bar */}
                                <div className="space-y-1.5 pt-1">
                                  <div className="flex items-center justify-between text-xs font-bold">
                                    <span className="text-slate-600">
                                      {prog.completedModulesCount} / {prog.totalModulesCount} Topics Completed
                                    </span>
                                    <span className="text-[#4F46E5] font-extrabold">
                                      {prog.progress}%
                                    </span>
                                  </div>
                                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/60">
                                    <div
                                      style={{
                                        width: `${
                                          prog.totalModulesCount > 0 ? Math.max(prog.progress, 0) : 0
                                        }%`,
                                      }}
                                      className="h-full bg-gradient-to-r from-[#4F46E5] to-violet-600 rounded-full transition-all duration-500 ease-out"
                                    />
                                  </div>
                                </div>

                                {/* Included Roadmaps Preview */}
                                {prog.learningPaths.length > 0 && (
                                  <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-200/70 space-y-1.5">
                                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                                      <Layers className="w-3 h-3 text-[#4F46E5]" />
                                      Syllabus Paths ({prog.learningPaths.length})
                                    </p>
                                    <div className="space-y-1">
                                      {prog.learningPaths.map((lp) => (
                                        <button
                                          key={lp.id}
                                          type="button"
                                          onClick={() => handleOpenSyllabus(prog.id, lp.id)}
                                          className="w-full text-left flex items-center justify-between text-xs font-semibold text-slate-700 hover:text-[#4F46E5] bg-white px-2.5 py-1.5 rounded-lg border border-slate-200/60 hover:border-indigo-200 transition"
                                        >
                                          <span className="truncate pr-2 font-bold">{lp.title}</span>
                                          <span className="text-[10px] font-bold text-slate-400 shrink-0">
                                            {lp.completedCount}/{lp.modulesCount} done
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Pinned Card Footer */}
                              <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                {prog.isEnrolled ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Enrolled</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={isEnrolling}
                                    onClick={() => handleEnroll(prog.id)}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] border border-indigo-200 px-3.5 py-2 text-xs font-extrabold transition disabled:opacity-60"
                                  >
                                    {isEnrolling ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                      <GraduationCap className="w-3.5 h-3.5" />
                                    )}
                                    <span>{isEnrolling ? "Enrolling..." : "Enroll Now"}</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleOpenSyllabus(prog.id)}
                                  className="bg-[#4F46E5] hover:bg-indigo-700 text-white text-xs font-extrabold px-4 py-2 rounded-xl flex items-center gap-1.5 transition shadow-xs"
                                >
                                  <span>{prog.isEnrolled ? "Open Syllabus" : "Preview Syllabus"}</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.section>
              ) : (
                <motion.section
                  key={`external-${selectedFilter}-${normalizedQuery}`}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4"
                >
                  {filteredExternalCourses.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center flex flex-col items-center justify-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
                        {selectedFilter === "Saved" ? (
                          <Star className="w-6 h-6 text-amber-500" />
                        ) : (
                          <Globe className="w-6 h-6" />
                        )}
                      </div>
                      <p className="text-xs font-semibold text-slate-500">
                        {selectedFilter === "Saved"
                          ? "You haven't bookmarked any external courses yet. Click the star icon on any resource card to save it here."
                          : "No external courses match your current search or filter."}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setSelectedFilter("All");
                        }}
                        className="px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-xs font-black transition shadow-xs"
                      >
                        {selectedFilter === "Saved" ? "Browse All External Courses" : "Reset Filters"}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                      {filteredExternalCourses.map((course, idx) => (
                        <motion.div
                          key={course.id}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.15 }}
                          transition={{
                            duration: 0.45,
                            delay: prefersReducedMotion ? 0 : Math.min(idx * 0.07, 0.35),
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="h-full"
                        >
                          <ExternalCourseCard
                            course={course}
                            targetRole={resumeContext.targetRole}
                            status={externalStatusMap[course.id] || "none"}
                            isSaved={savedExternalIds.includes(course.id)}
                            onToggleSave={handleToggleSaveExternal}
                            onStatusChange={handleExternalStatusChange}
                          />
                        </motion.div>
                      ))}
                    </div>
                  )}
                </motion.section>
              )}
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* Track A Interactive Course Syllabus Drawer */}
      <CourseSyllabusDrawer
        program={selectedProgram}
        targetRole={resumeContext.targetRole}
        defaultPathId={defaultPathId}
        enrolling={enrollingId === selectedProgram?.id}
        savingModuleIds={savingModuleIds}
        onClose={() => {
          setSelectedProgramId(null);
          setDefaultPathId(null);
        }}
        onEnroll={handleEnroll}
        onToggleModule={handleToggleModule}
      />
      </div>
    </SmoothScrollShell>
  );
}
