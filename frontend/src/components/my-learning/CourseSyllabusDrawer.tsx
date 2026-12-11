"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  X,
  Check,
  Clock,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Sparkles,
  BookOpen,
  Lightbulb,
  CheckCircle2,
  Loader2,
  Play,
} from "lucide-react";
import {
  computeRemainingMinutes,
  formatRemainingTimeLabel,
  type CuratedProgram,
} from "./types";

export function CourseSyllabusDrawer({
  program,
  targetRole,
  defaultPathId,
  enrolling,
  savingModuleIds,
  onClose,
  onEnroll,
  onToggleModule,
}: {
  program: CuratedProgram | null;
  targetRole: string;
  defaultPathId?: string | null;
  enrolling: boolean;
  savingModuleIds: Set<string>;
  onClose: () => void;
  onEnroll: (programId: string) => void;
  onToggleModule: (moduleId: string, nextCompleted: boolean) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!program) return;
    const initial = new Set<string>();
    if (defaultPathId) {
      initial.add(defaultPathId);
    } else if (program.learningPaths.length > 0) {
      const firstPending = program.learningPaths.find(
        (lp) => lp.completedCount < lp.modulesCount
      );
      initial.add((firstPending || program.learningPaths[0]).id);
    }
    setExpandedPaths(initial);
  }, [program?.id, defaultPathId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!program) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [program, onClose]);

  if (!program) return null;

  const remainingLabel = formatRemainingTimeLabel(
    computeRemainingMinutes(program),
    program.totalModulesCount
  );

  const togglePath = (pathId: string) => {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(pathId)) next.delete(pathId);
      else next.add(pathId);
      return next;
    });
  };

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Syllabus for ${program.title}`}
    >
      <div
        className="w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/70 space-y-3 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-50 text-[#4F46E5] border border-indigo-200">
                  {program.domain}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white text-slate-600 border border-slate-200">
                  {program.difficultyLevel}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50/80 text-[#4F46E5] border border-indigo-200/80 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {remainingLabel}
                </span>
                {program.isRecommended && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 border border-violet-200">
                    <Sparkles className="w-2.5 h-2.5" />
                    Recommended for You
                  </span>
                )}
              </div>

              <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                {program.title}
              </h2>
              <p className="text-xs font-medium text-slate-500 leading-relaxed">
                {program.description}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close syllabus drawer"
              className="w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center shrink-0 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Live Course Completion Progress Bar + Enrol CTA */}
          <div className="rounded-xl bg-white border border-slate-200/90 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="text-slate-600">
                  {program.completedModulesCount} / {program.totalModulesCount} Topics Completed
                </span>
                <span className="text-[#4F46E5]">{program.progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  style={{ width: `${program.totalModulesCount > 0 ? program.progress : 0}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-violet-600 transition-all duration-500 ease-out"
                />
              </div>
            </div>

            {program.isEnrolled ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold shrink-0 self-start sm:self-center">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Enrolled · Synced</span>
              </span>
            ) : (
              <button
                type="button"
                disabled={enrolling}
                onClick={() => onEnroll(program.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-xs font-extrabold shadow-xs transition shrink-0 self-start sm:self-center disabled:opacity-60"
              >
                {enrolling ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <BookOpen className="w-3.5 h-3.5" />
                )}
                <span>{enrolling ? "Enrolling..." : "Enroll Now"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Curriculum Paths & Modules */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5 bg-[#F8FAFC]">
          {program.learningPaths.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
              <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-600">
                No syllabus modules have been published for this course yet.
              </p>
            </div>
          ) : (
            program.learningPaths.map((lp, lpIdx) => {
              const isExpanded = expandedPaths.has(lp.id);
              return (
                <div
                  key={lp.id}
                  className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs"
                >
                  {/* Learning Path Accordion Header */}
                  <button
                    type="button"
                    onClick={() => togglePath(lp.id)}
                    className="w-full text-left p-4 hover:bg-slate-50/80 transition flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 font-black text-xs flex items-center justify-center shrink-0">
                        {lpIdx + 1}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-black text-slate-900 truncate">{lp.title}</h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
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
                        <span className="text-xs font-black text-[#4F46E5]">{lp.progress}%</span>
                        <p className="text-[10px] font-bold text-slate-400">
                          {lp.completedCount}/{lp.modulesCount} topics
                        </p>
                      </div>
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                  </button>

                  {/* Module / Topic Checklist */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50/40 p-4 space-y-3">
                      {lp.modules.map((mod, modIdx) => {
                        const isSaving = savingModuleIds.has(mod.id);
                        const practiceHref = `/interview?role=${encodeURIComponent(
                          targetRole || "Software Engineer"
                        )}&topic=${encodeURIComponent(mod.title)}`;

                        return (
                          <div
                            key={mod.id}
                            className={`rounded-2xl p-4 border transition space-y-3 ${
                              mod.isCompleted
                                ? "bg-emerald-50/50 border-emerald-200/80"
                                : "bg-white border-slate-200/90 hover:border-indigo-200"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              {/* Spring-Animated Interactive Completion Checkbox */}
                              <motion.button
                                type="button"
                                role="checkbox"
                                aria-checked={mod.isCompleted}
                                aria-label={`Mark ${mod.title} as ${
                                  mod.isCompleted ? "incomplete" : "completed"
                                }`}
                                disabled={isSaving}
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.88 }}
                                animate={
                                  prefersReducedMotion
                                    ? undefined
                                    : mod.isCompleted
                                    ? { scale: [1, 1.22, 1] }
                                    : { scale: 1 }
                                }
                                transition={{ type: "spring", stiffness: 520, damping: 20 }}
                                onClick={() => onToggleModule(mod.id, !mod.isCompleted)}
                                className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                                  mod.isCompleted
                                    ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                                    : "bg-white border-slate-300 hover:border-[#4F46E5] text-transparent"
                                } disabled:opacity-60`}
                              >
                                {isSaving ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin text-current" />
                                ) : (
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                )}
                              </motion.button>

                              <div className="min-w-0 flex-1 space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4
                                    onClick={() => onToggleModule(mod.id, !mod.isCompleted)}
                                    className={`text-xs sm:text-sm font-extrabold cursor-pointer transition ${
                                      mod.isCompleted
                                        ? "text-emerald-900 line-through decoration-emerald-500/60"
                                        : "text-slate-900 hover:text-[#4F46E5]"
                                    }`}
                                  >
                                    {modIdx + 1}. {mod.title}
                                  </h4>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                                      <Clock className="w-2.5 h-2.5" />
                                      {mod.estimatedDuration}
                                    </span>
                                    {mod.resourceUrl && (
                                      <a
                                        href={mod.resourceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[10px] font-bold text-[#4F46E5] bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md hover:bg-indigo-100 transition"
                                      >
                                        <span>Docs</span>
                                        <ExternalLink className="w-2.5 h-2.5" />
                                      </a>
                                    )}
                                    <Link
                                      href={practiceHref}
                                      title="Test Me on This Topic →"
                                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-0.5 text-[10px] font-extrabold shadow-xs transition"
                                    >
                                      <Play className="w-2.5 h-2.5 fill-current" />
                                      <span>Practice Topic</span>
                                    </Link>
                                  </div>
                                </div>

                                {/* Brief Study Notes */}
                                <p className="text-xs font-medium text-slate-600 leading-relaxed">
                                  {mod.description}
                                </p>

                                {mod.content && (
                                  <div className="rounded-xl bg-indigo-50/60 border border-indigo-100 p-2.5 text-[11px] font-semibold text-indigo-900">
                                    <span className="font-black uppercase tracking-wider text-[9px] text-[#4F46E5] block mb-0.5">
                                      Study Note
                                    </span>
                                    {mod.content}
                                  </div>
                                )}

                                {/* Key Interview Takeaways */}
                                {mod.learningObjectives && mod.learningObjectives.length > 0 && (
                                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 space-y-1">
                                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
                                      <Lightbulb className="w-3 h-3 text-amber-500" />
                                      Key Interview Takeaways
                                    </p>
                                    <ul className="space-y-0.5">
                                      {mod.learningObjectives.map((obj, oIdx) => (
                                        <li
                                          key={oIdx}
                                          className="text-[11px] font-semibold text-slate-700"
                                        >
                                          • {obj}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {/* Status & Full Action Row */}
                                <div className="pt-0.5 flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[10px] font-bold text-slate-400">
                                    {mod.isCompleted
                                      ? "Completed & synced to Dashboard"
                                      : "Tick checkbox when topic is mastered"}
                                  </span>
                                  <Link
                                    href={practiceHref}
                                    className="text-[11px] font-extrabold text-[#4F46E5] hover:text-indigo-700 transition"
                                  >
                                    Test Me on This Topic →
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
          <p className="text-[11px] font-semibold text-slate-400">
            Progress persists to Supabase PostgreSQL &amp; syncs with Dashboard
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
