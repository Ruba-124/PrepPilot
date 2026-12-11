"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowDown,
    ArrowUp,
    BookOpen,
    ChevronDown,
    ChevronUp,
    Cpu,
    FolderGit2,
    Layers,
    ListChecks,
    Plus,
    Sparkles,
    Trash2,
    X,
} from "lucide-react";

export type RoadmapDifficulty = "Beginner" | "Intermediate" | "Advanced";
export type RoadmapStatus = "active" | "draft" | "inactive";

export interface TechStackCategoryItem {
    category: string;
    tools: string[];
}

export interface AdminRoadmapPhase {
    id?: string;
    learningPathId?: string;
    phaseNumber: number;
    title: string;
    description: string;
    syllabusTopics: string[];
    techTools: string[];
    miniProject: string;
    estimatedWeeks: string;
    displayOrder: number;
}

export interface AdminRoleRoadmapItem {
    id: string;
    programId: string | null;
    slug: string;
    roleTitle: string;
    title: string;
    tagline: string;
    overview: string;
    domain: string;
    difficultyLevel: RoadmapDifficulty;
    estimatedDuration: string;
    techStack: TechStackCategoryItem[];
    howToAchieveSteps: string[];
    status: RoadmapStatus;
    displayOrder: number;
    phasesCount: number;
    totalTopicsCount: number;
    enrolledCount: number;
    phases: AdminRoadmapPhase[];
    createdAt: string;
    updatedAt: string;
}

export interface RoleRoadmapFormState {
    id: string;
    roleTitle: string;
    slug: string;
    domain: string;
    difficultyLevel: RoadmapDifficulty;
    estimatedDuration: string;
    status: RoadmapStatus;
    tagline: string;
    overview: string;
    howToAchieveSteps: string[];
    techStack: Array<{ category: string; toolsText: string }>;
    phases: Array<{
        id?: string;
        title: string;
        estimatedWeeks: string;
        description: string;
        topicsText: string;
        toolsText: string;
        miniProject: string;
    }>;
}

interface RoleRoadmapModalProps {
    open: boolean;
    initialRoadmap: AdminRoleRoadmapItem | null;
    saving: boolean;
    onClose: () => void;
    onSave: (payload: {
        id?: string;
        roleTitle: string;
        slug: string;
        domain: string;
        difficultyLevel: RoadmapDifficulty;
        estimatedDuration: string;
        status: RoadmapStatus;
        tagline: string;
        overview: string;
        howToAchieveSteps: string[];
        techStack: TechStackCategoryItem[];
        phases: Array<{
            id?: string;
            phaseNumber: number;
            title: string;
            description: string;
            syllabusTopics: string[];
            techTools: string[];
            miniProject: string;
            estimatedWeeks: string;
            displayOrder: number;
        }>;
    }) => Promise<void>;
}

const DOMAIN_SUGGESTIONS = [
    "Full Stack Development",
    "Backend Engineering",
    "Frontend Engineering",
    "AI & Machine Learning",
    "Software Engineering (SDE)",
    "Data Analytics & BI",
    "DevOps & Cloud Engineering",
    "Cybersecurity",
];

function slugifyRole(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
}

function buildInitialForm(roadmap: AdminRoleRoadmapItem | null): RoleRoadmapFormState {
    if (!roadmap) {
        return {
            id: "",
            roleTitle: "",
            slug: "",
            domain: "Full Stack Development",
            difficultyLevel: "Intermediate",
            estimatedDuration: "16 Weeks",
            status: "active",
            tagline: "",
            overview: "",
            howToAchieveSteps: [
                "Master core programming fundamentals and data structures",
                "Build 2-3 production-grade portfolio projects with real databases",
                "Practice system design, mock interviews, and ATS resume tailoring",
            ],
            techStack: [
                { category: "Languages", toolsText: "TypeScript, JavaScript, SQL" },
                { category: "Frameworks", toolsText: "React, Next.js, Node.js" },
            ],
            phases: [
                {
                    title: "Phase 1: Core Foundations & Language Mastery",
                    estimatedWeeks: "4 Weeks",
                    description:
                        "Establish strong language fluency, problem solving, and clean engineering workflows.",
                    topicsText:
                        "Time & Space Complexity\nCore Data Structures\nGit & Version Control\nClean Code Patterns",
                    toolsText: "TypeScript, Git, VS Code",
                    miniProject: "CLI Task & Data Structure Visualizer",
                },
            ],
        };
    }

    return {
        id: roadmap.id,
        roleTitle: roadmap.roleTitle || roadmap.title,
        slug: roadmap.slug || slugifyRole(roadmap.roleTitle || roadmap.title),
        domain: roadmap.domain || "Software Engineering (SDE)",
        difficultyLevel: roadmap.difficultyLevel || "Intermediate",
        estimatedDuration: roadmap.estimatedDuration || "12 Weeks",
        status: roadmap.status || "active",
        tagline: roadmap.tagline || "",
        overview: roadmap.overview || "",
        howToAchieveSteps:
            roadmap.howToAchieveSteps.length > 0 ? [...roadmap.howToAchieveSteps] : [""],
        techStack:
            roadmap.techStack.length > 0
                ? roadmap.techStack.map((item) => ({
                      category: item.category,
                      toolsText: item.tools.join(", "),
                  }))
                : [{ category: "Core Tools", toolsText: "" }],
        phases:
            roadmap.phases.length > 0
                ? roadmap.phases.map((p) => ({
                      id: p.id,
                      title: p.title,
                      estimatedWeeks: p.estimatedWeeks || "3 Weeks",
                      description: p.description || "",
                      topicsText: p.syllabusTopics.join("\n"),
                      toolsText: p.techTools.join(", "),
                      miniProject: p.miniProject || "",
                  }))
                : [],
    };
}

export function RoleRoadmapModal({
    open,
    initialRoadmap,
    saving,
    onClose,
    onSave,
}: RoleRoadmapModalProps) {
    const [form, setForm] = useState<RoleRoadmapFormState>(() =>
        buildInitialForm(initialRoadmap)
    );
    const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(initialRoadmap));
    const [expandedPhaseIndex, setExpandedPhaseIndex] = useState<number | null>(0);
    const [formError, setFormError] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            setForm(buildInitialForm(initialRoadmap));
            setSlugManuallyEdited(Boolean(initialRoadmap));
            setExpandedPhaseIndex(0);
            setFormError(null);
        }
    }, [open, initialRoadmap]);

    const handleRoleTitleChange = (value: string) => {
        setForm((prev) => ({
            ...prev,
            roleTitle: value,
            slug: slugManuallyEdited ? prev.slug : slugifyRole(value),
        }));
    };

    const addStrategyStep = () => {
        setForm((prev) => ({
            ...prev,
            howToAchieveSteps: [...prev.howToAchieveSteps, ""],
        }));
    };

    const updateStrategyStep = (index: number, value: string) => {
        setForm((prev) => {
            const next = [...prev.howToAchieveSteps];
            next[index] = value;
            return { ...prev, howToAchieveSteps: next };
        });
    };

    const moveStrategyStep = (index: number, delta: -1 | 1) => {
        setForm((prev) => {
            const target = index + delta;
            if (target < 0 || target >= prev.howToAchieveSteps.length) return prev;
            const next = [...prev.howToAchieveSteps];
            const [item] = next.splice(index, 1);
            next.splice(target, 0, item);
            return { ...prev, howToAchieveSteps: next };
        });
    };

    const removeStrategyStep = (index: number) => {
        setForm((prev) => ({
            ...prev,
            howToAchieveSteps: prev.howToAchieveSteps.filter((_, i) => i !== index),
        }));
    };

    const addTechCategory = () => {
        setForm((prev) => ({
            ...prev,
            techStack: [...prev.techStack, { category: "", toolsText: "" }],
        }));
    };

    const updateTechCategory = (
        index: number,
        field: "category" | "toolsText",
        value: string
    ) => {
        setForm((prev) => {
            const next = [...prev.techStack];
            next[index] = { ...next[index], [field]: value };
            return { ...prev, techStack: next };
        });
    };

    const removeTechCategory = (index: number) => {
        setForm((prev) => ({
            ...prev,
            techStack: prev.techStack.filter((_, i) => i !== index),
        }));
    };

    const addPhase = () => {
        setForm((prev) => {
            const nextIndex = prev.phases.length;
            setExpandedPhaseIndex(nextIndex);
            return {
                ...prev,
                phases: [
                    ...prev.phases,
                    {
                        title: `Phase ${nextIndex + 1}: `,
                        estimatedWeeks: "3 Weeks",
                        description: "",
                        topicsText: "",
                        toolsText: "",
                        miniProject: "",
                    },
                ],
            };
        });
    };

    const updatePhase = (
        index: number,
        field: keyof RoleRoadmapFormState["phases"][number],
        value: string
    ) => {
        setForm((prev) => {
            const next = [...prev.phases];
            next[index] = { ...next[index], [field]: value };
            return { ...prev, phases: next };
        });
    };

    const movePhase = (index: number, delta: -1 | 1) => {
        setForm((prev) => {
            const target = index + delta;
            if (target < 0 || target >= prev.phases.length) return prev;
            const next = [...prev.phases];
            const [item] = next.splice(index, 1);
            next.splice(target, 0, item);
            if (expandedPhaseIndex === index) setExpandedPhaseIndex(target);
            else if (expandedPhaseIndex === target) setExpandedPhaseIndex(index);
            return { ...prev, phases: next };
        });
    };

    const removePhase = (index: number) => {
        setForm((prev) => ({
            ...prev,
            phases: prev.phases.filter((_, i) => i !== index),
        }));
        if (expandedPhaseIndex === index) {
            setExpandedPhaseIndex(null);
        } else if (expandedPhaseIndex !== null && expandedPhaseIndex > index) {
            setExpandedPhaseIndex(expandedPhaseIndex - 1);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        const roleTitle = form.roleTitle.trim();
        if (!roleTitle) {
            setFormError("Role Title is required.");
            return;
        }

        const cleanSlug = slugifyRole(form.slug || roleTitle);
        if (!cleanSlug) {
            setFormError("A valid URL slug is required.");
            return;
        }

        const cleanPhases = form.phases
            .map((phase, idx) => ({
                id: phase.id,
                phaseNumber: idx + 1,
                title: phase.title.trim(),
                description: phase.description.trim(),
                syllabusTopics: phase.topicsText
                    .split(/\r?\n|,/)
                    .map((t) => t.trim())
                    .filter(Boolean),
                techTools: phase.toolsText
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean),
                miniProject: phase.miniProject.trim(),
                estimatedWeeks: phase.estimatedWeeks.trim() || "3 Weeks",
                displayOrder: idx + 1,
            }))
            .filter((p) => p.title.length > 0);

        if (form.status === "active" && cleanPhases.length === 0) {
            setFormError(
                "Add at least one Syllabus Phase with a title before publishing an Active role roadmap (or save as Draft)."
            );
            return;
        }

        const cleanTechStack: TechStackCategoryItem[] = form.techStack
            .map((item) => ({
                category: item.category.trim(),
                tools: item.toolsText
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean),
            }))
            .filter((item) => item.category.length > 0 && item.tools.length > 0);

        const cleanSteps = form.howToAchieveSteps.map((s) => s.trim()).filter(Boolean);

        await onSave({
            ...(form.id ? { id: form.id } : {}),
            roleTitle,
            slug: cleanSlug,
            domain: form.domain.trim() || "Software Engineering (SDE)",
            difficultyLevel: form.difficultyLevel,
            estimatedDuration: form.estimatedDuration.trim() || "12 Weeks",
            status: form.status,
            tagline: form.tagline.trim(),
            overview: form.overview.trim(),
            howToAchieveSteps: cleanSteps,
            techStack: cleanTechStack,
            phases: cleanPhases,
        });
    };

    return (
        <AnimatePresence>
            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/50 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.97, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97, y: 12 }}
                        className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
                    >
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/70">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                                    <Sparkles className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-lg font-bold text-slate-900 truncate">
                                        {form.id ? "Edit Role Roadmap" : "Create Role Roadmap"}
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        Define career metadata, achievement milestones, tech stack, and ordered syllabus phases.
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                                aria-label="Close modal"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Scrollable Body */}
                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
                            {formError && (
                                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                                    {formError}
                                </div>
                            )}

                            {/* Section 1: Core Metadata */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                                    <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                                    1. Role Identity & Metadata
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Role Title *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g., Full Stack Developer"
                                            value={form.roleTitle}
                                            onChange={(e) => handleRoleTitleChange(e.target.value)}
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            URL Slug *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="full-stack-developer"
                                            value={form.slug}
                                            onChange={(e) => {
                                                setSlugManuallyEdited(true);
                                                setForm((prev) => ({ ...prev, slug: e.target.value }));
                                            }}
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Category / Domain
                                        </label>
                                        <input
                                            type="text"
                                            list="roadmap-domain-suggestions"
                                            placeholder="e.g., AI & Machine Learning"
                                            value={form.domain}
                                            onChange={(e) =>
                                                setForm((prev) => ({ ...prev, domain: e.target.value }))
                                            }
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                        <datalist id="roadmap-domain-suggestions">
                                            {DOMAIN_SUGGESTIONS.map((item) => (
                                                <option key={item} value={item} />
                                            ))}
                                        </datalist>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Difficulty Level
                                        </label>
                                        <select
                                            value={form.difficultyLevel}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    difficultyLevel: e.target.value as RoadmapDifficulty,
                                                }))
                                            }
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        >
                                            <option value="Beginner">Beginner</option>
                                            <option value="Intermediate">Intermediate</option>
                                            <option value="Advanced">Advanced</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Estimated Duration
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="e.g., 16 Weeks"
                                            value={form.estimatedDuration}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    estimatedDuration: e.target.value,
                                                }))
                                            }
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Publish Status
                                        </label>
                                        <select
                                            value={form.status}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    status: e.target.value as RoadmapStatus,
                                                }))
                                            }
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        >
                                            <option value="active">Active (Live to Students)</option>
                                            <option value="draft">Draft (Hidden)</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Tagline (1-line summary shown on cards)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g., Build end-to-end production web applications from React UIs to scalable Postgres backends."
                                        value={form.tagline}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, tagline: e.target.value }))
                                        }
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Role Overview (What this role does & career outcome)
                                    </label>
                                    <textarea
                                        rows={3}
                                        placeholder="Explain day-to-day responsibilities, hiring bar, and what candidates will master..."
                                        value={form.overview}
                                        onChange={(e) =>
                                            setForm((prev) => ({ ...prev, overview: e.target.value }))
                                        }
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-y"
                                    />
                                </div>
                            </div>

                            {/* Section 2: How to Achieve This Role */}
                            <div className="pt-4 border-t border-slate-100 space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        <ListChecks className="w-3.5 h-3.5 text-emerald-600" />
                                        2. How to Achieve This Role (Ordered Strategy)
                                    </div>
                                    <button
                                        type="button"
                                        onClick={addStrategyStep}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100 transition-colors"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        Add Step
                                    </button>
                                </div>

                                <div className="space-y-2">
                                    {form.howToAchieveSteps.map((step, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">
                                                {index + 1}
                                            </span>
                                            <input
                                                type="text"
                                                placeholder={`Milestone step #${index + 1}`}
                                                value={step}
                                                onChange={(e) => updateStrategyStep(index, e.target.value)}
                                                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                            />
                                            <button
                                                type="button"
                                                disabled={index === 0}
                                                onClick={() => moveStrategyStep(index, -1)}
                                                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30"
                                                title="Move step up"
                                            >
                                                <ArrowUp className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={index === form.howToAchieveSteps.length - 1}
                                                onClick={() => moveStrategyStep(index, 1)}
                                                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30"
                                                title="Move step down"
                                            >
                                                <ArrowDown className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeStrategyStep(index)}
                                                className="p-1.5 rounded-lg border border-rose-200 text-rose-500 hover:bg-rose-50"
                                                title="Remove step"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                    {form.howToAchieveSteps.length === 0 && (
                                        <p className="text-xs text-slate-400 italic">
                                            No strategy steps yet. Click &quot;Add Step&quot; to guide students step by step.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Section 3: Categorized Tech Stack Builder */}
                            <div className="pt-4 border-t border-slate-100 space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                                        3. Tech Stack Builder
                                    </div>
                                    <button
                                        type="button"
                                        onClick={addTechCategory}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold hover:bg-indigo-100 transition-colors"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        Add Category
                                    </button>
                                </div>

                                <div className="space-y-2.5">
                                    {form.techStack.map((item, index) => (
                                        <div
                                            key={index}
                                            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-slate-50/70 p-3 rounded-xl border border-slate-200"
                                        >
                                            <div className="sm:col-span-4">
                                                <input
                                                    type="text"
                                                    placeholder="Category (e.g., Databases)"
                                                    value={item.category}
                                                    onChange={(e) =>
                                                        updateTechCategory(index, "category", e.target.value)
                                                    }
                                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                                />
                                            </div>
                                            <div className="sm:col-span-7">
                                                <input
                                                    type="text"
                                                    placeholder="Tools comma-separated (e.g., PostgreSQL, Redis, Prisma)"
                                                    value={item.toolsText}
                                                    onChange={(e) =>
                                                        updateTechCategory(index, "toolsText", e.target.value)
                                                    }
                                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                                />
                                            </div>
                                            <div className="sm:col-span-1 flex justify-end">
                                                <button
                                                    type="button"
                                                    onClick={() => removeTechCategory(index)}
                                                    className="p-2 rounded-lg border border-rose-200 text-rose-500 hover:bg-rose-50"
                                                    title="Remove category"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Section 4: Ordered Syllabus Phases Builder */}
                            <div className="pt-4 border-t border-slate-100 space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        <Layers className="w-3.5 h-3.5 text-purple-600" />
                                        4. Syllabus Phases Builder ({form.phases.length})
                                    </div>
                                    <button
                                        type="button"
                                        onClick={addPhase}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        Add Syllabus Phase
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {form.phases.map((phase, index) => {
                                        const isExpanded = expandedPhaseIndex === index;
                                        const topicCount = phase.topicsText
                                            .split(/\r?\n|,/)
                                            .map((t) => t.trim())
                                            .filter(Boolean).length;

                                        return (
                                            <div
                                                key={index}
                                                className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs"
                                            >
                                                <div className="px-4 py-3 bg-slate-50 flex items-center justify-between gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setExpandedPhaseIndex(isExpanded ? null : index)
                                                        }
                                                        className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                                                    >
                                                        <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 text-xs font-bold shrink-0">
                                                            Phase {index + 1}
                                                        </span>
                                                        <span className="text-sm font-semibold text-slate-900 truncate">
                                                            {phase.title.trim() || "Untitled Syllabus Phase"}
                                                        </span>
                                                        <span className="text-xs text-slate-500 shrink-0 hidden sm:inline">
                                                            · {phase.estimatedWeeks || "3 Weeks"} · {topicCount} topics
                                                        </span>
                                                    </button>

                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        <button
                                                            type="button"
                                                            disabled={index === 0}
                                                            onClick={() => movePhase(index, -1)}
                                                            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-800 disabled:opacity-30"
                                                            title="Move phase up"
                                                        >
                                                            <ArrowUp className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={index === form.phases.length - 1}
                                                            onClick={() => movePhase(index, 1)}
                                                            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-800 disabled:opacity-30"
                                                            title="Move phase down"
                                                        >
                                                            <ArrowDown className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => removePhase(index)}
                                                            className="p-1.5 rounded-lg border border-rose-200 bg-white text-rose-500 hover:bg-rose-50"
                                                            title="Delete phase"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setExpandedPhaseIndex(isExpanded ? null : index)
                                                            }
                                                            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/60"
                                                            aria-label="Toggle phase editor"
                                                        >
                                                            {isExpanded ? (
                                                                <ChevronUp className="w-4 h-4" />
                                                            ) : (
                                                                <ChevronDown className="w-4 h-4" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>

                                                {isExpanded && (
                                                    <div className="p-4 space-y-3.5 border-t border-slate-100">
                                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                            <div className="sm:col-span-2">
                                                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                                                    Phase Title *
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    placeholder="e.g., Phase 1: Core Programming & DSA"
                                                                    value={phase.title}
                                                                    onChange={(e) =>
                                                                        updatePhase(index, "title", e.target.value)
                                                                    }
                                                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                                                    Phase Duration
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    placeholder="e.g., 4 Weeks"
                                                                    value={phase.estimatedWeeks}
                                                                    onChange={(e) =>
                                                                        updatePhase(
                                                                            index,
                                                                            "estimatedWeeks",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                                                Phase Description
                                                            </label>
                                                            <textarea
                                                                rows={2}
                                                                placeholder="Summary of learning goals for this phase..."
                                                                value={phase.description}
                                                                onChange={(e) =>
                                                                    updatePhase(index, "description", e.target.value)
                                                                }
                                                                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-y"
                                                            />
                                                        </div>

                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                            <div>
                                                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                                                    Syllabus Topics (one per line or comma-separated)
                                                                </label>
                                                                <textarea
                                                                    rows={4}
                                                                    placeholder={"React Hooks & State\nNext.js App Router\nServer Actions & Caching"}
                                                                    value={phase.topicsText}
                                                                    onChange={(e) =>
                                                                        updatePhase(
                                                                            index,
                                                                            "topicsText",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-y"
                                                                />
                                                            </div>
                                                            <div className="space-y-3">
                                                                <div>
                                                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                                                        Phase Tech Tools (comma-separated)
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        placeholder="React, Next.js, Tailwind CSS"
                                                                        value={phase.toolsText}
                                                                        onChange={(e) =>
                                                                            updatePhase(
                                                                                index,
                                                                                "toolsText",
                                                                                e.target.value
                                                                            )
                                                                        }
                                                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                                                    />
                                                                </div>
                                                                <div>
                                                                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
                                                                        <FolderGit2 className="w-3.5 h-3.5 text-indigo-600" />
                                                                        Hands-on Capstone / Mini-Project
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        placeholder="e.g., Build a Multi-tenant Job Board with Auth"
                                                                        value={phase.miniProject}
                                                                        onChange={(e) =>
                                                                            updatePhase(
                                                                                index,
                                                                                "miniProject",
                                                                                e.target.value
                                                                            )
                                                                        }
                                                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                    {form.phases.length === 0 && (
                                        <div className="p-6 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
                                            No syllabus phases added yet. Add phases so learners see a clear multi-stage roadmap.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Sticky Footer Controls */}
                            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 shadow-sm shadow-indigo-200 transition-colors"
                                >
                                    {saving
                                        ? "Saving Roadmap..."
                                        : form.id
                                          ? "Save Roadmap Changes"
                                          : "Create Role Roadmap"}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
