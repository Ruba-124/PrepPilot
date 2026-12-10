"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";
import {
  computeLearningSummary,
  loadLearningProgressMap,
  toggleModuleCompletionInStorage,
  type LearningProgressMap,
} from "@/lib/hardcoded-learning";
import {
  Search,
  Sparkles,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  Layers,
  Filter,
  Check,
  Award,
  X,
  PlayCircle,
} from "lucide-react";

const DOMAINS = [
  "All",
  "Core CS & Algorithms",
  "Frontend Engineering",
  "Backend Engineering",
  "AI / ML Engineering",
  "System Architecture",
];

const DOMAIN_THEMES: Record<string, { bg: string; text: string; border: string }> = {
  "System Architecture": { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" },
  "Backend Engineering": { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  "AI / ML Engineering": { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
  "Frontend Engineering": { bg: "bg-sky-50", text: "text-sky-700", border: "border-sky-200" },
  "Core CS & Algorithms": { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200" },
};

export default function MyLearningPage() {
  const router = useRouter();

  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [profile, setProfile] = useState<{ fullName: string; targetRole: string } | null>(null);
  const [progressMap, setProgressMap] = useState<LearningProgressMap>({});

  // Search & Filters
  const [search, setSearch] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("All");

  // Selected Track ID for syllabus modal
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [expandedPathId, setExpandedPathId] = useState<string | null>(null);

  // Hydrate learner identity from session cookie and localStorage progress (zero backend DB calls)
  useEffect(() => {
    let resolvedUserId: string | undefined;
    try {
      const cookieEntry = document.cookie
        .split("; ")
        .find((row) => row.startsWith("cc_session=") || row.startsWith("mock_user_session="));
      if (cookieEntry) {
        const raw = cookieEntry.slice(cookieEntry.indexOf("=") + 1);
        const parsed = JSON.parse(decodeURIComponent(raw));
        if (parsed?.id) resolvedUserId = parsed.id;
        setProfile({
          fullName:
            parsed?.full_name ||
            parsed?.user_metadata?.full_name ||
            "Learner",
          targetRole:
            parsed?.target_role ||
            parsed?.user_metadata?.target_role ||
            "Software Engineer",
        });
      }
    } catch {
      // Fall back to default guest/learner label and shared localStorage progress
    }
    setUserId(resolvedUserId);
    setProgressMap(loadLearningProgressMap(resolvedUserId));
  }, []);

  const summary = useMemo(() => computeLearningSummary(progressMap), [progressMap]);
  const { tracks, stats, nextPendingModule } = summary;

  const selectedTrack = useMemo(
    () => tracks.find((t) => t.id === selectedTrackId) || null,
    [tracks, selectedTrackId]
  );

  const filteredTracks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tracks.filter((track) => {
      const matchesSearch =
        !q ||
        track.title.toLowerCase().includes(q) ||
        track.description.toLowerCase().includes(q) ||
        track.domain.toLowerCase().includes(q) ||
        track.learningPaths.some(
          (lp) =>
            lp.title.toLowerCase().includes(q) ||
            lp.modules.some((m) => m.title.toLowerCase().includes(q))
        );

      const matchesDomain =
        selectedDomain === "All" ||
        track.domain.toLowerCase() === selectedDomain.toLowerCase() ||
        track.learningPaths.some((lp) => lp.domain.toLowerCase() === selectedDomain.toLowerCase());

      return matchesSearch && matchesDomain;
    });
  }, [tracks, search, selectedDomain]);

  function handleToggleModule(moduleId: string, currentlyCompleted: boolean) {
    const updated = toggleModuleCompletionInStorage(moduleId, !currentlyCompleted, userId);
    setProgressMap(updated);
  }

  function handleOpenTrackSyllabus(trackId: string, defaultPathId?: string) {
    setSelectedTrackId(trackId);
    const target = tracks.find((t) => t.id === trackId);
    if (defaultPathId) {
      setExpandedPathId(defaultPathId);
    } else if (target && target.learningPaths.length > 0) {
      setExpandedPathId(target.learningPaths[0].id);
    }
  }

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

  const fullName = profile?.fullName || "Learner";
  const initials =
    fullName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "LN";

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 flex flex-col md:flex-row">
      {/* Left Sidebar */}
      <StudentSidebar
        fullName={fullName}
        targetRole={profile?.targetRole || "Candidate"}
        onSignOut={handleSignOut}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen bg-[#F8FAFC]">
        {/* Top Header */}
        <header className="h-14 bg-white border-b border-slate-200/90 px-6 flex items-center justify-between shrink-0 sticky top-0 z-10 shadow-xs">
          <div className="relative w-72 sm:w-80">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tracks, roadmaps, topics..."
              className="w-full rounded-xl bg-slate-50/80 border border-slate-200 pl-9 pr-8 py-1.5 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none transition"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/upload"
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-3.5 py-1.5 text-xs font-extrabold shadow-sm transition flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span>+ Start Mock Interview</span>
            </Link>

            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-extrabold text-[11px] flex items-center justify-center shadow-xs">
                {initials}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-extrabold text-slate-900 leading-none">{fullName}</p>
                <p className="text-[10px] font-semibold text-slate-400 mt-0.5">Learner</p>
              </div>
            </div>
          </div>
        </header>

        {/* Viewport Content Area */}
        <main className="flex-1 p-4 sm:p-6 bg-[#F8FAFC] flex flex-col gap-6 min-h-[calc(100vh-56px)] max-w-7xl mx-auto w-full">
          {/* Page Title */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4 shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  CAREER TRAINING HUB
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  All Tracks Open
                </span>
              </div>
              <h1 className="text-2xl font-black text-slate-900 mt-1">
                Curated Career Tracks &amp; Study Roadmaps
              </h1>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Explore structured preparation tracks, complete ordered technical modules, and track your study progress locally.
              </p>
            </div>
          </div>

          {/* KPI Metrics Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 shrink-0">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                  Career Tracks
                </p>
                <p className="text-2xl font-black text-slate-900 mt-1">
                  {stats.tracksCount} <span className="text-xs font-bold text-slate-400">Open</span>
                </p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center font-bold">
                <BookOpen className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                  Study Roadmaps
                </p>
                <p className="text-2xl font-black text-indigo-600 mt-1">
                  {stats.totalPaths} <span className="text-xs font-bold text-slate-400">Tracks</span>
                </p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center font-bold">
                <Layers className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                  Completed Modules
                </p>
                <p className="text-2xl font-black text-emerald-600 mt-1">
                  {stats.completedModules} / {stats.totalModules}
                </p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center font-bold">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider">
                  Overall Progress
                </p>
                <p className="text-2xl font-black text-[#F97316] mt-1">
                  {stats.overallProgress}%
                </p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-orange-50 text-[#F97316] border border-orange-100 flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Continue Learning Banner */}
          {nextPendingModule && (
            <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-5 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 text-blue-200 px-2 py-0.5 rounded-md">
                  CONTINUE LEARNING
                </span>
                <h3 className="text-base font-black text-white mt-1">
                  {nextPendingModule.title}
                </h3>
                <p className="text-xs text-blue-200">
                  From: <strong>{nextPendingModule.trackTitle}</strong> · Roadmap:{" "}
                  <strong>{nextPendingModule.pathTitle}</strong> · Duration:{" "}
                  {nextPendingModule.duration}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handleOpenTrackSyllabus(nextPendingModule.trackId, nextPendingModule.pathId)
                  }
                  className="bg-white hover:bg-blue-50 text-blue-900 rounded-xl px-4 py-2 text-xs font-black flex items-center gap-1.5 shadow-xs transition"
                >
                  <PlayCircle className="w-4 h-4 text-blue-700" />
                  <span>Open Module →</span>
                </button>
              </div>
            </div>
          )}

          {/* Domain Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Track:
            </span>
            {DOMAINS.map((domain) => {
              const isSelected = selectedDomain === domain;
              return (
                <button
                  key={domain}
                  onClick={() => setSelectedDomain(domain)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-[#1E2544] text-white shadow-xs"
                      : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/80"
                  }`}
                >
                  <span>{domain}</span>
                </button>
              );
            })}
          </div>

          {/* Curated Tracks Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                Available Preparation Tracks ({filteredTracks.length})
              </h2>
              <span className="text-xs font-semibold text-slate-400">
                Click any track to inspect modules and mark progress
              </span>
            </div>

            {filteredTracks.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center flex flex-col items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <BookOpen className="w-6 h-6" />
                </div>
                <p className="text-xs font-semibold text-slate-500">
                  No preparation tracks match your current filter.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setSelectedDomain("All");
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition shadow-xs"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredTracks.map((track) => {
                  const theme = DOMAIN_THEMES[track.domain] || {
                    bg: "bg-slate-100",
                    text: "text-slate-700",
                    border: "border-slate-200",
                  };

                  return (
                    <div
                      key={track.id}
                      className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:border-blue-300 transition flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg border ${theme.bg} ${theme.text} ${theme.border}`}
                          >
                            {track.domain}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 border border-slate-200">
                              {track.difficultyLevel}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-50 text-slate-500 border border-slate-200 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {track.duration}
                            </span>
                          </div>
                        </div>

                        <div>
                          <h3
                            onClick={() => handleOpenTrackSyllabus(track.id)}
                            className="text-base font-black text-slate-900 hover:text-blue-600 cursor-pointer transition leading-snug"
                          >
                            {track.title}
                          </h3>
                          <p className="text-xs font-medium text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                            {track.description}
                          </p>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-slate-500">Track Progress</span>
                            <span className="text-blue-700 font-extrabold">{track.progress}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/60">
                            <div
                              style={{ width: `${Math.max(track.progress, 4)}%` }}
                              className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-500"
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                            <span>
                              {track.completedModulesCount} of {track.totalModulesCount} module(s) completed
                            </span>
                            <span>{track.pathsCount} roadmaps</span>
                          </div>
                        </div>

                        {/* Roadmaps Preview */}
                        <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-200/70 space-y-1.5">
                          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <Layers className="w-3 h-3 text-blue-600" />
                            Included Roadmaps ({track.learningPaths.length})
                          </p>
                          <div className="space-y-1.5">
                            {track.learningPaths.map((lp) => (
                              <div
                                key={lp.id}
                                className="flex items-center justify-between text-xs font-semibold text-slate-700 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200/50"
                              >
                                <span className="truncate pr-2 font-bold">{lp.title}</span>
                                <span className="text-[10px] font-bold text-slate-400 shrink-0">
                                  {lp.completedCount}/{lp.modulesCount} done
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Footer Action */}
                      <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                        <span className="text-[11px] font-bold text-slate-500">
                          {track.totalModulesCount} Total Module(s)
                        </span>

                        <button
                          onClick={() => handleOpenTrackSyllabus(track.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-4 py-2 rounded-xl flex items-center gap-1.5 transition shadow-xs"
                        >
                          <span>Open Syllabus</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SYLLABUS & MODULES VIEWER MODAL */}
          {selectedTrack && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
              <div className="w-full max-w-3xl bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-4 max-h-[92vh] overflow-y-auto font-sans flex flex-col">
                {/* Header */}
                <div className="flex items-start justify-between border-b border-slate-100 pb-4 shrink-0">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                        {selectedTrack.domain}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600">
                        {selectedTrack.difficultyLevel}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-50 text-slate-500">
                        {selectedTrack.duration}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {selectedTrack.progress}% Completed
                      </span>
                    </div>

                    <h2 className="text-xl font-black text-slate-900 mt-1">
                      {selectedTrack.title}
                    </h2>
                    <p className="text-xs font-semibold text-slate-500 leading-relaxed">
                      {selectedTrack.description}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedTrackId(null)}
                    className="p-1 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Roadmaps List */}
                <div className="space-y-4 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                      Curriculum Roadmaps ({selectedTrack.learningPaths.length})
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-400">
                      Sequential module progression
                    </span>
                  </div>

                  <div className="space-y-3">
                    {selectedTrack.learningPaths.map((lp, lpIdx) => {
                      const isExpanded = expandedPathId === lp.id;
                      return (
                        <div
                          key={lp.id}
                          className="bg-slate-50/70 border border-slate-200/90 rounded-2xl overflow-hidden transition"
                        >
                          {/* Path Header */}
                          <div
                            onClick={() => setExpandedPathId(isExpanded ? null : lp.id)}
                            className="p-4 cursor-pointer hover:bg-slate-100/70 transition flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 font-black text-xs flex items-center justify-center shrink-0">
                                {lpIdx + 1}
                              </div>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-sm font-black text-slate-900 truncate">
                                    {lp.title}
                                  </h4>
                                  <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-white text-slate-600 border border-slate-200">
                                    {lp.difficultyLevel}
                                  </span>
                                  <span className="text-[10px] font-bold text-slate-400">
                                    {lp.duration}
                                  </span>
                                </div>
                                <p className="text-xs font-medium text-slate-500 truncate mt-0.5">
                                  {lp.description}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <div className="text-right hidden sm:block">
                                <span className="text-xs font-black text-blue-700">{lp.progress}%</span>
                                <p className="text-[10px] font-bold text-slate-400">
                                  {lp.completedCount} / {lp.modulesCount} done
                                </p>
                              </div>
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-slate-500" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-slate-500" />
                              )}
                            </div>
                          </div>

                          {/* Modules Checklist */}
                          {isExpanded && (
                            <div className="border-t border-slate-200/80 bg-white p-4 space-y-3">
                              <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                                <span>Step-by-Step Curriculum Modules</span>
                                <span>{lp.modules.length} Modules Total</span>
                              </div>

                              <div className="space-y-2.5">
                                {lp.modules.map((mod, modIdx) => (
                                  <div
                                    key={mod.id}
                                    className={`rounded-2xl p-4 border transition flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                                      mod.isCompleted
                                        ? "bg-emerald-50/50 border-emerald-200/80"
                                        : "bg-slate-50/60 border-slate-200/80 hover:border-slate-300"
                                    }`}
                                  >
                                    <div className="flex items-start gap-3 flex-1 min-w-0">
                                      <div
                                        className={`w-6 h-6 rounded-lg font-black text-xs flex items-center justify-center shrink-0 mt-0.5 ${
                                          mod.isCompleted
                                            ? "bg-emerald-600 text-white"
                                            : "bg-slate-200 text-slate-700"
                                        }`}
                                      >
                                        {mod.isCompleted ? (
                                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                                        ) : (
                                          mod.displayOrder || modIdx + 1
                                        )}
                                      </div>

                                      <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <h5
                                            className={`text-xs font-black ${
                                              mod.isCompleted
                                                ? "text-emerald-900 line-through decoration-emerald-500/60"
                                                : "text-slate-900"
                                            }`}
                                          >
                                            {mod.title}
                                          </h5>
                                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.2 rounded-md bg-white border border-slate-200/80 text-slate-500">
                                            <Clock className="w-2.5 h-2.5" />
                                            {mod.estimatedDuration}
                                          </span>
                                          {mod.resourceUrl ? (
                                            <a
                                              href={mod.resourceUrl}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 hover:underline bg-blue-50 border border-blue-200 px-2 py-0.2 rounded-md"
                                            >
                                              <span>Documentation / Guide</span>
                                              <ExternalLink className="w-2.5 h-2.5" />
                                            </a>
                                          ) : null}
                                        </div>

                                        <p className="text-xs font-medium text-slate-600 mt-1 leading-relaxed">
                                          {mod.description}
                                        </p>

                                        {mod.content ? (
                                          <p className="text-[11px] font-semibold text-indigo-700 bg-indigo-50/70 border border-indigo-100 rounded-lg px-2.5 py-1.5 mt-2">
                                            {mod.content}
                                          </p>
                                        ) : null}

                                        {mod.learningObjectives && mod.learningObjectives.length > 0 ? (
                                          <div className="flex flex-wrap gap-1 mt-2">
                                            {mod.learningObjectives.map((obj, oIdx) => (
                                              <span
                                                key={oIdx}
                                                className="text-[10px] font-semibold text-slate-600 bg-white border border-slate-200/80 px-2 py-0.5 rounded-md"
                                              >
                                                ✓ {obj}
                                              </span>
                                            ))}
                                          </div>
                                        ) : null}
                                      </div>
                                    </div>

                                    {/* Mark as Complete Action */}
                                    <div className="shrink-0 self-end md:self-center">
                                      <button
                                        onClick={() => handleToggleModule(mod.id, mod.isCompleted)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow-2xs ${
                                          mod.isCompleted
                                            ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-300"
                                            : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                                        }`}
                                      >
                                        {mod.isCompleted ? (
                                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                                        ) : (
                                          <span className="w-3 h-3 rounded-full border border-slate-400" />
                                        )}
                                        <span>{mod.isCompleted ? "Completed" : "Mark Complete"}</span>
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-end pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setSelectedTrackId(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                  >
                    Close Curriculum
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
