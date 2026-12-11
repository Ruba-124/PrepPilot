"use client";

import {
  CheckCircle2,
  Clock,
  ExternalLink,
  PlayCircle,
  Sparkles,
  Star,
} from "lucide-react";
import type {
  ExternalTrackingStatus,
  RankedExternalCourse,
} from "@/lib/external-courses";

const PLATFORM_STYLES: Record<string, string> = {
  freeCodeCamp: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Coursera: "bg-blue-50 text-blue-700 border-blue-200",
  YouTube: "bg-rose-50 text-rose-700 border-rose-200",
  MDN: "bg-slate-100 text-slate-800 border-slate-300",
  Docs: "bg-indigo-50 text-[#4F46E5] border-indigo-200",
  GitHub: "bg-slate-900 text-white border-slate-900",
  "DeepLearning.AI": "bg-violet-50 text-violet-700 border-violet-200",
};

export function ExternalCourseCard({
  course,
  targetRole,
  status,
  isSaved,
  onToggleSave,
  onStatusChange,
}: {
  course: RankedExternalCourse;
  targetRole: string;
  status: ExternalTrackingStatus;
  isSaved: boolean;
  onToggleSave: (courseId: string) => void;
  onStatusChange: (courseId: string, nextStatus: ExternalTrackingStatus) => void;
}) {
  const platformStyle =
    PLATFORM_STYLES[course.platform] || "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <div className="h-full bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-all flex flex-col justify-between gap-4">
      <div className="space-y-3">
        {/* Top Badges + Star Bookmark */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg border ${platformStyle}`}
            >
              {course.platform}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 border border-slate-200">
              {course.difficulty}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-50 text-slate-500 border border-slate-200 inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              {course.duration}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
              {course.category}
            </span>
            <button
              type="button"
              onClick={() => onToggleSave(course.id)}
              aria-label={isSaved ? `Remove ${course.title} from Saved` : `Save ${course.title}`}
              title={isSaved ? "Saved to queue (click to remove)" : "Save to reading/watching queue"}
              className={`w-7 h-7 rounded-lg border flex items-center justify-center transition ${
                isSaved
                  ? "bg-amber-50 border-amber-300 text-amber-500 shadow-xs"
                  : "bg-white border-slate-200 text-slate-400 hover:text-amber-500 hover:border-amber-200"
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isSaved ? "fill-amber-400 text-amber-500" : ""}`} />
            </button>
          </div>
        </div>

        {/* Resume / Role Match Pill */}
        {course.matchedGap ? (
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl">
            <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
            <span>Matches your gap in {course.matchedGap}</span>
          </div>
        ) : course.matchedRole ? (
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#4F46E5] bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-xl">
            <Sparkles className="w-3 h-3 text-[#4F46E5] shrink-0" />
            <span>Recommended for {targetRole}</span>
          </div>
        ) : null}

        {/* Title & Description */}
        <div>
          <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
            {course.title}
          </h3>
          <p className="text-xs font-medium text-slate-500 mt-1 leading-relaxed line-clamp-2">
            {course.description}
          </p>
        </div>

        {/* Skill Tags */}
        <div className="flex flex-wrap gap-1.5">
          {course.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-200/80 px-2 py-0.5 rounded-md"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Pinned Footer Actions */}
      <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              onStatusChange(course.id, status === "started" ? "none" : "started")
            }
            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border transition inline-flex items-center gap-1 ${
              status === "started"
                ? "bg-amber-50 text-amber-700 border-amber-200"
                : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <PlayCircle className="w-3 h-3" />
            <span>Started</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onStatusChange(course.id, status === "completed" ? "none" : "completed")
            }
            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold border transition inline-flex items-center gap-1 ${
              status === "completed"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            <span>Done</span>
          </button>
        </div>

        <a
          href={course.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white px-3.5 py-2 text-xs font-extrabold shadow-xs transition"
        >
          <span>Open Course</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
