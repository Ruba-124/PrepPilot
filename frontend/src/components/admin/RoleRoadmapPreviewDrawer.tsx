"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    CheckCircle2,
    Clock,
    Cpu,
    Edit3,
    FolderGit2,
    Layers,
    ListChecks,
    Sparkles,
    X,
} from "lucide-react";
import type { AdminRoleRoadmapItem } from "./RoleRoadmapModal";

interface RoleRoadmapPreviewDrawerProps {
    roadmap: AdminRoleRoadmapItem | null;
    onClose: () => void;
    onEdit: (roadmap: AdminRoleRoadmapItem) => void;
}

export function RoleRoadmapPreviewDrawer({
    roadmap,
    onClose,
    onEdit,
}: RoleRoadmapPreviewDrawerProps) {
    return (
        <AnimatePresence>
            {roadmap && (
                <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
                    <div className="flex-1" onClick={onClose} />
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", stiffness: 320, damping: 32 }}
                        className="w-full max-w-2xl bg-white border-l border-slate-200 shadow-2xl h-full flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/70 flex items-start justify-between gap-4">
                            <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${
                                            roadmap.status === "active"
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                : roadmap.status === "draft"
                                                  ? "bg-amber-50 text-amber-700 border-amber-200"
                                                  : "bg-slate-100 text-slate-600 border-slate-200"
                                        }`}
                                    >
                                        {roadmap.status}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                        {roadmap.difficultyLevel}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                                        {roadmap.domain}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 truncate">
                                    {roadmap.roleTitle}
                                </h3>
                                <p className="text-xs text-slate-500 font-mono">
                                    /dashboard/learning-paths/{roadmap.slug}
                                </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => {
                                        onClose();
                                        onEdit(roadmap);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
                                >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                                    aria-label="Close preview"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                            {/* Summary strip */}
                            <div className="grid grid-cols-3 gap-3">
                                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                        Duration
                                    </p>
                                    <p className="text-sm font-bold text-slate-900 mt-1 flex items-center gap-1.5">
                                        <Clock className="w-4 h-4 text-indigo-600" />
                                        {roadmap.estimatedDuration}
                                    </p>
                                </div>
                                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                        Phases
                                    </p>
                                    <p className="text-sm font-bold text-slate-900 mt-1 flex items-center gap-1.5">
                                        <Layers className="w-4 h-4 text-purple-600" />
                                        {roadmap.phasesCount} Phases
                                    </p>
                                </div>
                                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                        Syllabus Topics
                                    </p>
                                    <p className="text-sm font-bold text-slate-900 mt-1 flex items-center gap-1.5">
                                        <Sparkles className="w-4 h-4 text-emerald-600" />
                                        {roadmap.totalTopicsCount} Topics
                                    </p>
                                </div>
                            </div>

                            {/* Tagline & Overview */}
                            {(roadmap.tagline || roadmap.overview) && (
                                <div className="space-y-2">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                        Role Overview
                                    </h4>
                                    {roadmap.tagline && (
                                        <p className="text-sm font-semibold text-slate-800">
                                            {roadmap.tagline}
                                        </p>
                                    )}
                                    {roadmap.overview && (
                                        <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                                            {roadmap.overview}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* How to Achieve Strategy */}
                            {roadmap.howToAchieveSteps.length > 0 && (
                                <div className="space-y-2.5">
                                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        <ListChecks className="w-3.5 h-3.5 text-emerald-600" />
                                        How to Achieve This Role
                                    </h4>
                                    <div className="space-y-2">
                                        {roadmap.howToAchieveSteps.map((step, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50/50 border border-emerald-100"
                                            >
                                                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                                    {idx + 1}
                                                </span>
                                                <p className="text-sm text-slate-700">{step}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Categorized Tech Stack */}
                            {roadmap.techStack.length > 0 && (
                                <div className="space-y-2.5">
                                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                                        Required Tech Stack
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {roadmap.techStack.map((group, idx) => (
                                            <div
                                                key={idx}
                                                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60"
                                            >
                                                <p className="text-xs font-bold text-slate-700 mb-2">
                                                    {group.category}
                                                </p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {group.tools.map((tool) => (
                                                        <span
                                                            key={tool}
                                                            className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-xs font-medium text-slate-700"
                                                        >
                                                            {tool}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Ordered Syllabus Phases */}
                            <div className="space-y-3">
                                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                                    <Layers className="w-3.5 h-3.5 text-purple-600" />
                                    Syllabus Roadmap Phases ({roadmap.phases.length})
                                </h4>
                                {roadmap.phases.length === 0 ? (
                                    <div className="p-5 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                                        No phases defined yet. Click &quot;Edit&quot; to add syllabus phases.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {roadmap.phases.map((phase, idx) => (
                                            <div
                                                key={phase.id || idx}
                                                className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                                                            Phase {phase.phaseNumber || idx + 1} · {phase.estimatedWeeks}
                                                        </span>
                                                        <h5 className="text-sm font-bold text-slate-900 mt-0.5">
                                                            {phase.title}
                                                        </h5>
                                                    </div>
                                                </div>
                                                {phase.description && (
                                                    <p className="text-xs text-slate-600 leading-relaxed">
                                                        {phase.description}
                                                    </p>
                                                )}
                                                {phase.syllabusTopics.length > 0 && (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                                                        {phase.syllabusTopics.map((topic, tIdx) => (
                                                            <div
                                                                key={tIdx}
                                                                className="flex items-center gap-1.5 text-xs text-slate-700"
                                                            >
                                                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                                <span className="truncate">{topic}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                                {phase.techTools.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                                        {phase.techTools.map((tool) => (
                                                            <span
                                                                key={tool}
                                                                className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-medium"
                                                            >
                                                                {tool}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                                {phase.miniProject && (
                                                    <div className="mt-1 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs text-slate-700">
                                                        <FolderGit2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                                                        <span>
                                                            <strong className="font-semibold">Mini-Project:</strong>{" "}
                                                            {phase.miniProject}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
