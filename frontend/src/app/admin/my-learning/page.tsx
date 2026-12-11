"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
    BookOpen,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Clock,
    Edit3,
    ExternalLink,
    Eye,
    EyeOff,
    Filter,
    Globe,
    GraduationCap,
    Layers,
    Loader2,
    Plus,
    RefreshCw,
    RotateCcw,
    Search,
    Sparkles,
    Star,
    Trash2,
    Users,
    X,
} from "lucide-react";
import {
    PageHeader,
    ScrollSection,
    SectionHeading,
    StaggerGrid,
    StaggerItem,
} from "@/components/MotionPrimitives";
import {
    AdminProgramItem,
    AdminSyllabusDrawer,
} from "@/components/admin/AdminSyllabusDrawer";

type ActiveTab = "curated" | "external" | "learners";
type PlatformOption =
    | "freeCodeCamp"
    | "Coursera"
    | "YouTube"
    | "MDN"
    | "Docs"
    | "GitHub"
    | "DeepLearning.AI";
type DifficultyOption = "Beginner" | "Intermediate" | "Advanced";
type CategoryOption = "Technical" | "System Design" | "Behavioral";

interface ManagedExternalCourse {
    id: string;
    title: string;
    description: string;
    platform: PlatformOption;
    url: string;
    duration: string;
    difficulty: DifficultyOption;
    category: CategoryOption;
    skills: string[];
    roles: string[];
    matchedSkillGap?: string | null;
    targetRole?: string | null;
    active: boolean;
    featured: boolean;
}

interface LearnerEnrollmentItem {
    programId: string;
    title: string;
    progress: number;
    status: string;
}

interface LearnerCompletedDetail {
    moduleId: string;
    moduleTitle: string;
    pathTitle: string;
    programId: string;
    programTitle: string;
    completedAt: string | null;
}

interface LearnerProgressRow {
    userId: string;
    fullName: string;
    targetRole: string;
    enrolledCourses: LearnerEnrollmentItem[];
    enrolledCount: number;
    completedTopicsCount: number;
    totalTopicsCount: number;
    overallProgress: number;
    lastActive: string;
    completedDetails: LearnerCompletedDetail[];
}

interface CourseFormState {
    id?: string;
    title: string;
    description: string;
    domain: string;
    category: string;
    difficultyLevel: DifficultyOption;
    duration: string;
    status: "active" | "draft" | "inactive";
    initialPathTitle: string;
}

interface ExternalFormState {
    id?: string;
    title: string;
    description: string;
    platform: PlatformOption;
    url: string;
    duration: string;
    difficulty: DifficultyOption;
    category: CategoryOption;
    skillsText: string;
    targetRole: string;
    matchedSkillGap: string;
    active: boolean;
    featured: boolean;
}

const PLATFORM_OPTIONS: PlatformOption[] = [
    "freeCodeCamp",
    "Coursera",
    "YouTube",
    "MDN",
    "Docs",
    "GitHub",
    "DeepLearning.AI",
];

const DIFFICULTY_OPTIONS: DifficultyOption[] = ["Beginner", "Intermediate", "Advanced"];
const CATEGORY_OPTIONS: CategoryOption[] = ["Technical", "System Design", "Behavioral"];

const EMPTY_COURSE_FORM: CourseFormState = {
    title: "",
    description: "",
    domain: "Full Stack Engineer",
    category: "Technical",
    difficultyLevel: "Intermediate",
    duration: "4 weeks",
    status: "active",
    initialPathTitle: "Core Foundations",
};

const EMPTY_EXTERNAL_FORM: ExternalFormState = {
    title: "",
    description: "",
    platform: "freeCodeCamp",
    url: "https://",
    duration: "2 hrs",
    difficulty: "Intermediate",
    category: "Technical",
    skillsText: "TypeScript, System Design",
    targetRole: "Full Stack Engineer",
    matchedSkillGap: "",
    active: true,
    featured: false,
};

function formatRelativeOrDate(value: string | null | undefined): string {
    if (!value) return "Recently";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "Recently";
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function getPlatformBadgeClasses(platform: string): string {
    switch (platform) {
        case "Coursera":
            return "bg-blue-50 text-blue-700 border-blue-200";
        case "freeCodeCamp":
            return "bg-emerald-50 text-emerald-700 border-emerald-200";
        case "YouTube":
            return "bg-rose-50 text-rose-700 border-rose-200";
        case "MDN":
        case "Docs":
            return "bg-indigo-50 text-indigo-700 border-indigo-200";
        case "DeepLearning.AI":
            return "bg-amber-50 text-amber-700 border-amber-200";
        default:
            return "bg-slate-100 text-slate-700 border-slate-200";
    }
}

function getDifficultyBadgeClasses(difficulty: string): string {
    switch (difficulty) {
        case "Beginner":
            return "bg-emerald-50 text-emerald-700 border-emerald-200";
        case "Advanced":
            return "bg-amber-50 text-amber-700 border-amber-200";
        default:
            return "bg-indigo-50 text-indigo-700 border-indigo-200";
    }
}

export default function AdminMyLearningPage() {
    const prefersReducedMotion = useReducedMotion();
    const [activeTab, setActiveTab] = useState<ActiveTab>("curated");

    const [programs, setPrograms] = useState<AdminProgramItem[]>([]);
    const [externalCourses, setExternalCourses] = useState<ManagedExternalCourse[]>([]);
    const [learners, setLearners] = useState<LearnerProgressRow[]>([]);
    const [totalCurriculumModules, setTotalCurriculumModules] = useState(0);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(
        null
    );

    // Search & filter state
    const [courseSearch, setCourseSearch] = useState("");
    const [courseStatusFilter, setCourseStatusFilter] = useState<
        "all" | "active" | "draft" | "inactive"
    >("all");

    const [externalSearch, setExternalSearch] = useState("");
    const [externalCategoryFilter, setExternalCategoryFilter] = useState<"all" | CategoryOption>(
        "all"
    );

    const [learnerSearch, setLearnerSearch] = useState("");
    const [learnerRoleFilter, setLearnerRoleFilter] = useState("all");
    const [expandedLearnerId, setExpandedLearnerId] = useState<string | null>(null);
    const [learnerActionId, setLearnerActionId] = useState<string | null>(null);

    // Modals & Drawers
    const [syllabusProgram, setSyllabusProgram] = useState<AdminProgramItem | null>(null);
    const [courseModalOpen, setCourseModalOpen] = useState(false);
    const [courseForm, setCourseForm] = useState<CourseFormState>(EMPTY_COURSE_FORM);
    const [savingCourse, setSavingCourse] = useState(false);

    const [externalModalOpen, setExternalModalOpen] = useState(false);
    const [externalForm, setExternalForm] = useState<ExternalFormState>(EMPTY_EXTERNAL_FORM);
    const [savingExternal, setSavingExternal] = useState(false);

    const showToast = useCallback((message: string, type: "success" | "error" = "success") => {
        setToast({ type, message });
    }, []);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 4000);
        return () => clearTimeout(timer);
    }, [toast]);

    const fetchAllData = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        try {
            const [progRes, extRes, progTrackRes] = await Promise.all([
                fetch("/api/admin/programs"),
                fetch("/api/admin/external-courses"),
                fetch("/api/admin/learning-progress"),
            ]);

            if (progRes.ok) {
                const progJson = await progRes.json();
                if (progJson.success && Array.isArray(progJson.programs)) {
                    setPrograms(progJson.programs);
                    setSyllabusProgram((prev) =>
                        prev
                            ? progJson.programs.find((p: AdminProgramItem) => p.id === prev.id) ||
                              null
                            : null
                    );
                }
            }

            if (extRes.ok) {
                const extJson = await extRes.json();
                if (extJson.success && Array.isArray(extJson.courses)) {
                    setExternalCourses(extJson.courses);
                }
            }

            if (progTrackRes.ok) {
                const trackJson = await progTrackRes.json();
                if (trackJson.success) {
                    setLearners(Array.isArray(trackJson.learners) ? trackJson.learners : []);
                    setTotalCurriculumModules(Number(trackJson.totalCurriculumModules || 0));
                }
            }
        } catch (err) {
            console.error("Failed to fetch admin my-learning data:", err);
            showToast("Could not load My Learning management data.", "error");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [showToast]);

    useEffect(() => {
        void fetchAllData(false);
    }, [fetchAllData]);

    // Summary stats across all 3 tabs
    const summaryStats = useMemo(() => {
        const activeCourses = programs.filter((p) => (p.status || "active") === "active").length;
        const totalEnrolments = programs.reduce((acc, p) => acc + (p.enrollmentsCount || 0), 0);
        const totalModules = programs.reduce((acc, p) => acc + (p.totalModulesCount || 0), 0);
        const activeExternal = externalCourses.filter((c) => c.active).length;
        const activeLearners = learners.filter((l) => l.enrolledCount > 0 || l.completedTopicsCount > 0).length;
        return {
            activeCourses,
            totalCourses: programs.length,
            totalEnrolments,
            totalModules,
            activeExternal,
            totalExternal: externalCourses.length,
            activeLearners,
            totalLearners: learners.length,
        };
    }, [programs, externalCourses, learners]);

    const filteredPrograms = useMemo(() => {
        const q = courseSearch.trim().toLowerCase();
        return programs.filter((p) => {
            const st = (p.status || "active").toLowerCase();
            if (courseStatusFilter !== "all" && st !== courseStatusFilter) return false;
            if (!q) return true;
            return (
                p.title.toLowerCase().includes(q) ||
                (p.description || "").toLowerCase().includes(q) ||
                (p.domain || "").toLowerCase().includes(q) ||
                (p.category || "").toLowerCase().includes(q)
            );
        });
    }, [programs, courseSearch, courseStatusFilter]);

    const filteredExternalCourses = useMemo(() => {
        const q = externalSearch.trim().toLowerCase();
        return externalCourses.filter((c) => {
            if (externalCategoryFilter !== "all" && c.category !== externalCategoryFilter) {
                return false;
            }
            if (!q) return true;
            return (
                c.title.toLowerCase().includes(q) ||
                c.description.toLowerCase().includes(q) ||
                c.platform.toLowerCase().includes(q) ||
                (c.matchedSkillGap || "").toLowerCase().includes(q) ||
                (c.targetRole || "").toLowerCase().includes(q) ||
                c.skills.some((s) => s.toLowerCase().includes(q))
            );
        });
    }, [externalCourses, externalSearch, externalCategoryFilter]);

    const uniqueLearnerRoles = useMemo(() => {
        const set = new Set<string>();
        for (const l of learners) {
            if (l.targetRole) set.add(l.targetRole);
        }
        return Array.from(set).sort();
    }, [learners]);

    const filteredLearners = useMemo(() => {
        const q = learnerSearch.trim().toLowerCase();
        return learners.filter((l) => {
            if (learnerRoleFilter !== "all" && l.targetRole !== learnerRoleFilter) return false;
            if (!q) return true;
            return (
                l.fullName.toLowerCase().includes(q) ||
                l.targetRole.toLowerCase().includes(q) ||
                l.enrolledCourses.some((ec) => ec.title.toLowerCase().includes(q))
            );
        });
    }, [learners, learnerSearch, learnerRoleFilter]);

    // Curated Course CRUD handlers
    const openCreateCourseModal = () => {
        setCourseForm(EMPTY_COURSE_FORM);
        setCourseModalOpen(true);
    };

    const openEditCourseModal = (program: AdminProgramItem) => {
        setCourseForm({
            id: program.id,
            title: program.title,
            description: program.description || "",
            domain: program.domain || "Full Stack Engineer",
            category: program.category || "Technical",
            difficultyLevel:
                (program.difficultyLevel as DifficultyOption) || "Intermediate",
            duration: program.duration || "4 weeks",
            status: (program.status as "active" | "draft" | "inactive") || "active",
            initialPathTitle: "",
        });
        setCourseModalOpen(true);
    };

    const handleSaveCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!courseForm.title.trim()) {
            showToast("Course title is required.", "error");
            return;
        }
        setSavingCourse(true);
        try {
            const isEdit = Boolean(courseForm.id);
            const res = await fetch("/api/admin/programs", {
                method: isEdit ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...(isEdit ? { id: courseForm.id } : {}),
                    title: courseForm.title.trim(),
                    description: courseForm.description.trim(),
                    domain: courseForm.domain.trim(),
                    category: courseForm.category.trim(),
                    difficultyLevel: courseForm.difficultyLevel,
                    duration: courseForm.duration.trim() || "4 weeks",
                    status: courseForm.status,
                    ...(!isEdit && courseForm.initialPathTitle.trim()
                        ? { initialPathTitle: courseForm.initialPathTitle.trim() }
                        : {}),
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || "Failed to save course");
            }
            setCourseModalOpen(false);
            showToast(isEdit ? "Course updated and synced to learners." : "New curated course published.");
            await fetchAllData(true);
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Failed to save course.", "error");
        } finally {
            setSavingCourse(false);
        }
    };

    const handleDeleteCourse = async (program: AdminProgramItem) => {
        try {
            const res = await fetch(`/api/admin/programs?id=${encodeURIComponent(program.id)}`, {
                method: "DELETE",
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || "Failed to delete course");
            }
            showToast(`Deleted "${program.title}".`);
            await fetchAllData(true);
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Could not delete course.", "error");
        }
    };

    // External Course CRUD handlers
    const openCreateExternalModal = () => {
        setExternalForm(EMPTY_EXTERNAL_FORM);
        setExternalModalOpen(true);
    };

    const openEditExternalModal = (course: ManagedExternalCourse) => {
        setExternalForm({
            id: course.id,
            title: course.title,
            description: course.description,
            platform: course.platform,
            url: course.url,
            duration: course.duration,
            difficulty: course.difficulty,
            category: course.category,
            skillsText: course.skills.join(", "),
            targetRole: course.targetRole || course.roles[0] || "Full Stack Engineer",
            matchedSkillGap: course.matchedSkillGap || "",
            active: course.active,
            featured: course.featured,
        });
        setExternalModalOpen(true);
    };

    const handleSaveExternal = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!externalForm.title.trim() || !externalForm.url.trim()) {
            showToast("Title and URL are required for external courses.", "error");
            return;
        }
        setSavingExternal(true);
        try {
            const isEdit = Boolean(externalForm.id);
            const skills = externalForm.skillsText
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
            const res = await fetch("/api/admin/external-courses", {
                method: isEdit ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...(isEdit ? { id: externalForm.id } : {}),
                    title: externalForm.title.trim(),
                    description: externalForm.description.trim(),
                    platform: externalForm.platform,
                    url: externalForm.url.trim(),
                    duration: externalForm.duration.trim() || "2 hrs",
                    difficulty: externalForm.difficulty,
                    category: externalForm.category,
                    skills,
                    roles: externalForm.targetRole.trim()
                        ? [externalForm.targetRole.trim()]
                        : ["Full Stack Engineer"],
                    targetRole: externalForm.targetRole.trim() || "Full Stack Engineer",
                    matchedSkillGap: externalForm.matchedSkillGap.trim() || null,
                    active: externalForm.active,
                    featured: externalForm.featured,
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || "Failed to save external resource");
            }
            setExternalModalOpen(false);
            showToast(
                isEdit
                    ? "External course updated."
                    : "External course added for learners."
            );
            await fetchAllData(true);
        } catch (err) {
            showToast(
                err instanceof Error ? err.message : "Failed to save external course.",
                "error"
            );
        } finally {
            setSavingExternal(false);
        }
    };

    const handleToggleExternalFlag = async (
        course: ManagedExternalCourse,
        field: "active" | "featured"
    ) => {
        try {
            const res = await fetch("/api/admin/external-courses", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: course.id,
                    [field]: !course[field],
                }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || "Failed to update external course");
            }
            setExternalCourses((prev) =>
                prev.map((c) => (c.id === course.id ? { ...c, [field]: !course[field] } : c))
            );
            showToast(
                field === "featured"
                    ? `${course.title} ${!course.featured ? "marked featured" : "unfeatured"}.`
                    : `${course.title} ${!course.active ? "published to learners" : "hidden from learners"}.`
            );
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Update failed.", "error");
        }
    };

    const handleDeleteExternal = async (course: ManagedExternalCourse) => {
        try {
            const res = await fetch(
                `/api/admin/external-courses?id=${encodeURIComponent(course.id)}`,
                { method: "DELETE" }
            );
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || "Failed to delete external course");
            }
            showToast(`Removed "${course.title}".`);
            await fetchAllData(true);
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Delete failed.", "error");
        }
    };

    // Learner progress moderation handlers
    const handleLearnerProgressAction = async (
        action: "verify_module" | "reset_module" | "reset_student",
        userId: string,
        moduleId?: string
    ) => {
        const key = `${action}:${userId}:${moduleId || "all"}`;
        setLearnerActionId(key);
        try {
            const res = await fetch("/api/admin/learning-progress", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action, userId, moduleId }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || "Progress action failed");
            }
            showToast(
                action === "reset_student"
                    ? "Student module progress reset."
                    : action === "reset_module"
                      ? "Topic completion reset for student."
                      : "Topic verified for student."
            );
            await fetchAllData(true);
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Action failed.", "error");
        } finally {
            setLearnerActionId(null);
        }
    };

    return (
        <div className="px-4 sm:px-6 lg:px-10 py-6 sm:py-8 md:py-10 max-w-7xl mx-auto space-y-8 sm:space-y-10 min-w-0">
            {/* Toast Notification */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: -16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -16 }}
                        className={`fixed top-5 left-4 right-4 sm:left-auto sm:right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
                            toast.type === "error"
                                ? "bg-rose-50 text-rose-800 border-rose-200"
                                : "bg-emerald-50 text-emerald-800 border-emerald-200"
                        }`}
                    >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{toast.message}</span>
                        <button
                            onClick={() => setToast(null)}
                            className="ml-2 p-0.5 rounded hover:bg-black/5"
                            aria-label="Dismiss notification"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Page Header */}
            <PageHeader
                badge="LEARNING OPERATIONS"
                title="My Learning Control"
                subtitle="Curate PrepPilot internal syllabi, publish role-matched external resources, and track student module completions in real time."
                rightSlot={
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={() => void fetchAllData(true)}
                            disabled={refreshing}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold shadow-sm hover:bg-slate-50 transition-colors disabled:opacity-60"
                        >
                            <RefreshCw
                                className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                            />
                            Refresh Sync
                        </button>
                        {activeTab === "curated" && (
                            <button
                                onClick={openCreateCourseModal}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold shadow-sm hover:bg-indigo-700 transition-colors"
                            >
                                <Plus className="w-4 h-4" />
                                Post New Course
                            </button>
                        )}
                        {activeTab === "external" && (
                            <button
                                onClick={openCreateExternalModal}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold shadow-sm hover:bg-indigo-700 transition-colors"
                            >
                                <Plus className="w-4 h-4" />
                                Post External Course
                            </button>
                        )}
                    </div>
                }
            />

            {/* Top Summary Strip */}
            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                <StaggerItem>
                    <div className="h-full flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-5 shadow-card hover:shadow-cardHover transition-shadow">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Curated Courses
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                <BookOpen className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <p className="text-3xl font-bold tracking-tight text-slate-900 font-heading">
                                {summaryStats.activeCourses}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                                {summaryStats.totalCourses} total • {summaryStats.totalModules} syllabus topics
                            </p>
                        </div>
                    </div>
                </StaggerItem>

                <StaggerItem>
                    <div className="h-full flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-5 shadow-card hover:shadow-cardHover transition-shadow">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Course Enrolments
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                                <GraduationCap className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <p className="text-3xl font-bold tracking-tight text-slate-900 font-heading">
                                {summaryStats.totalEnrolments}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                                Synced live across learner accounts
                            </p>
                        </div>
                    </div>
                </StaggerItem>

                <StaggerItem>
                    <div className="h-full flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-5 shadow-card hover:shadow-cardHover transition-shadow">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                External Resources
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <Globe className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <p className="text-3xl font-bold tracking-tight text-slate-900 font-heading">
                                {summaryStats.activeExternal}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                                {summaryStats.totalExternal} curated role & gap links
                            </p>
                        </div>
                    </div>
                </StaggerItem>

                <StaggerItem>
                    <div className="h-full flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-5 shadow-card hover:shadow-cardHover transition-shadow">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Active Learners
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                                <Users className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <p className="text-3xl font-bold tracking-tight text-slate-900 font-heading">
                                {summaryStats.activeLearners}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                                Out of {summaryStats.totalLearners} registered students
                            </p>
                        </div>
                    </div>
                </StaggerItem>
            </StaggerGrid>

            {/* Sliding 3-Tab Switcher */}
            <div className="bg-white border border-slate-200 rounded-2xl p-1.5 shadow-sm w-full sm:w-auto inline-flex flex-wrap gap-1">
                {(
                    [
                        {
                            id: "curated",
                            label: "PrepPilot Curated Courses",
                            count: programs.length,
                            icon: Layers,
                        },
                        {
                            id: "external",
                            label: "External Role Courses & Resources",
                            count: externalCourses.length,
                            icon: Globe,
                        },
                        {
                            id: "learners",
                            label: "Learner Progress & Enrolment Tracker",
                            count: learners.length,
                            icon: Users,
                        },
                    ] as const
                ).map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`relative px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 ${
                                active ? "text-white" : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            {active && (
                                <motion.span
                                    layoutId={
                                        prefersReducedMotion ? undefined : "adminMyLearningTabPill"
                                    }
                                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                                    className="absolute inset-0 bg-indigo-600 rounded-xl shadow-sm"
                                />
                            )}
                            <span className="relative z-10 flex items-center gap-2">
                                <Icon className="w-4 h-4" />
                                <span>{tab.label}</span>
                                <span
                                    className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                                        active
                                            ? "bg-white/20 text-white"
                                            : "bg-slate-100 text-slate-600"
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            </span>
                        </button>
                    );
                })}
            </div>

            {loading ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-16 flex flex-col items-center justify-center text-slate-500">
                    <Loader2 className="w-7 h-7 animate-spin text-indigo-600 mb-3" />
                    <p className="text-sm font-medium">Loading My Learning management console...</p>
                </div>
            ) : (
                <AnimatePresence mode="wait">
                    {/* TAB 1: CURATED COURSES */}
                    {activeTab === "curated" && (
                        <motion.div
                            key="tab-curated"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-6"
                        >
                            <ScrollSection className="space-y-6">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <SectionHeading
                                        title="PrepPilot Curated Courses"
                                        subtitle="Create structured courses, edit metadata, and build ordered learning paths & syllabus topics synced straight to learners."
                                    />
                                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                                        <div className="relative flex-1 sm:flex-none">
                                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                            <input
                                                type="text"
                                                value={courseSearch}
                                                onChange={(e) => setCourseSearch(e.target.value)}
                                                placeholder="Search courses or roles..."
                                                className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 w-full sm:w-64"
                                            />
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
                                            {(["all", "active", "draft", "inactive"] as const).map(
                                                (st) => (
                                                    <button
                                                        key={st}
                                                        onClick={() => setCourseStatusFilter(st)}
                                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                                                            courseStatusFilter === st
                                                                ? "bg-indigo-600 text-white"
                                                                : "text-slate-600 hover:bg-slate-50"
                                                        }`}
                                                    >
                                                        {st}
                                                    </button>
                                                )
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {filteredPrograms.length === 0 ? (
                                    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
                                        <BookOpen className="w-9 h-9 text-slate-300 mx-auto mb-3" />
                                        <p className="text-base font-semibold text-slate-800">
                                            No matching curated courses
                                        </p>
                                        <p className="text-sm text-slate-500 mt-1">
                                            Post a new PrepPilot course or clear your search filter.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                                        {filteredPrograms.map((program) => {
                                            const statusLabel = program.status || "active";
                                            return (
                                                <div
                                                    key={program.id}
                                                    className="h-full flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-6 shadow-card hover:shadow-cardHover transition-all"
                                                >
                                                    <div>
                                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span
                                                                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                                                                        statusLabel === "active"
                                                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                                            : statusLabel === "draft"
                                                                              ? "bg-amber-50 text-amber-700 border-amber-200"
                                                                              : "bg-slate-100 text-slate-600 border-slate-200"
                                                                    }`}
                                                                >
                                                                    {statusLabel}
                                                                </span>
                                                                {program.difficultyLevel && (
                                                                    <span
                                                                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getDifficultyBadgeClasses(
                                                                            program.difficultyLevel
                                                                        )}`}
                                                                    >
                                                                        {program.difficultyLevel}
                                                                    </span>
                                                                )}
                                                                {program.category && (
                                                                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                                                                        {program.category}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <button
                                                                    onClick={() =>
                                                                        openEditCourseModal(program)
                                                                    }
                                                                    className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                                                    title="Edit course metadata"
                                                                >
                                                                    <Edit3 className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() =>
                                                                        void handleDeleteCourse(
                                                                            program
                                                                        )
                                                                    }
                                                                    className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                                                    title="Delete course"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <h3 className="text-lg font-semibold text-slate-900 font-heading">
                                                            {program.title}
                                                        </h3>
                                                        <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">
                                                            {program.description ||
                                                                "Structured PrepPilot interview track and guided syllabus."}
                                                        </p>

                                                        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                                                            <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 font-medium">
                                                                Target: {program.domain || "General"}
                                                            </span>
                                                            <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 font-medium">
                                                                {program.pathsCount} paths •{" "}
                                                                {program.totalModulesCount} topics
                                                            </span>
                                                            {program.duration && (
                                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 font-medium">
                                                                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                                                                    {program.duration}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                                                        <div className="flex items-center gap-5 text-xs">
                                                            <div>
                                                                <span className="text-slate-400 block">
                                                                    Enrollees
                                                                </span>
                                                                <span className="font-bold text-slate-900 text-sm">
                                                                    {program.enrollmentsCount}
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <span className="text-slate-400 block">
                                                                    Avg Completion
                                                                </span>
                                                                <span className="font-bold text-indigo-600 text-sm">
                                                                    {program.avgCompletionRate}%
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <button
                                                            onClick={() =>
                                                                setSyllabusProgram(program)
                                                            }
                                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-indigo-600 transition-colors"
                                                        >
                                                            Manage Syllabus →
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </ScrollSection>
                        </motion.div>
                    )}

                    {/* TAB 2: EXTERNAL ROLE COURSES & RESOURCES */}
                    {activeTab === "external" && (
                        <motion.div
                            key="tab-external"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-6"
                        >
                            <ScrollSection className="space-y-6">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <SectionHeading
                                        title="External Role Courses & Resources"
                                        subtitle="Curate Coursera, freeCodeCamp, YouTube, and official docs matched to student skill gaps and target tracks."
                                    />
                                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                                        <div className="relative flex-1 sm:flex-none">
                                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                            <input
                                                type="text"
                                                value={externalSearch}
                                                onChange={(e) => setExternalSearch(e.target.value)}
                                                placeholder="Search title, skill, platform..."
                                                className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 w-full sm:w-64"
                                            />
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
                                            {(["all", ...CATEGORY_OPTIONS] as const).map((cat) => (
                                                <button
                                                    key={cat}
                                                    onClick={() => setExternalCategoryFilter(cat)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                                        externalCategoryFilter === cat
                                                            ? "bg-indigo-600 text-white"
                                                            : "text-slate-600 hover:bg-slate-50"
                                                    }`}
                                                >
                                                    {cat === "all" ? "All" : cat}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {filteredExternalCourses.length === 0 ? (
                                    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
                                        <Globe className="w-9 h-9 text-slate-300 mx-auto mb-3" />
                                        <p className="text-base font-semibold text-slate-800">
                                            No matching external courses
                                        </p>
                                        <p className="text-sm text-slate-500 mt-1">
                                            Add a new external resource or adjust your filters.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                                        {filteredExternalCourses.map((course) => (
                                            <div
                                                key={course.id}
                                                className={`h-full flex flex-col justify-between bg-white border rounded-2xl p-6 shadow-card hover:shadow-cardHover transition-all ${
                                                    course.active
                                                        ? "border-slate-200"
                                                        : "border-slate-200 opacity-75 bg-slate-50/70"
                                                }`}
                                            >
                                                <div>
                                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span
                                                                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getPlatformBadgeClasses(
                                                                    course.platform
                                                                )}`}
                                                            >
                                                                {course.platform}
                                                            </span>
                                                            <span
                                                                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getDifficultyBadgeClasses(
                                                                    course.difficulty
                                                                )}`}
                                                            >
                                                                {course.difficulty}
                                                            </span>
                                                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                                                                {course.duration}
                                                            </span>
                                                            {course.featured && (
                                                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                                                                    <Sparkles className="w-3 h-3" />
                                                                    Featured
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                onClick={() =>
                                                                    void handleToggleExternalFlag(
                                                                        course,
                                                                        "featured"
                                                                    )
                                                                }
                                                                className={`p-2 rounded-lg transition-colors ${
                                                                    course.featured
                                                                        ? "text-amber-500 bg-amber-50"
                                                                        : "text-slate-400 hover:text-amber-500 hover:bg-amber-50"
                                                                }`}
                                                                title={
                                                                    course.featured
                                                                        ? "Remove featured"
                                                                        : "Mark featured"
                                                                }
                                                            >
                                                                <Star
                                                                    className={`w-4 h-4 ${
                                                                        course.featured
                                                                            ? "fill-amber-400"
                                                                            : ""
                                                                    }`}
                                                                />
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    void handleToggleExternalFlag(
                                                                        course,
                                                                        "active"
                                                                    )
                                                                }
                                                                className={`p-2 rounded-lg transition-colors ${
                                                                    course.active
                                                                        ? "text-emerald-600 bg-emerald-50"
                                                                        : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                                                }`}
                                                                title={
                                                                    course.active
                                                                        ? "Visible to learners (click to hide)"
                                                                        : "Hidden from learners (click to publish)"
                                                                }
                                                            >
                                                                {course.active ? (
                                                                    <Eye className="w-4 h-4" />
                                                                ) : (
                                                                    <EyeOff className="w-4 h-4" />
                                                                )}
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    openEditExternalModal(course)
                                                                }
                                                                className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                                                title="Edit external resource"
                                                            >
                                                                <Edit3 className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() =>
                                                                    void handleDeleteExternal(
                                                                        course
                                                                    )
                                                                }
                                                                className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                                                title="Delete external resource"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <h3 className="text-lg font-semibold text-slate-900 font-heading">
                                                        {course.title}
                                                    </h3>
                                                    <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">
                                                        {course.description}
                                                    </p>

                                                    <div className="mt-4 flex flex-wrap gap-1.5">
                                                        {course.matchedSkillGap && (
                                                            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                                Gap: {course.matchedSkillGap}
                                                            </span>
                                                        )}
                                                        {(course.targetRole || course.roles[0]) && (
                                                            <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                                                                Role: {course.targetRole || course.roles[0]}
                                                            </span>
                                                        )}
                                                        {course.skills.slice(0, 4).map((skill) => (
                                                            <span
                                                                key={skill}
                                                                className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600"
                                                            >
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                                                    <span
                                                        className={`text-xs font-semibold ${
                                                            course.active
                                                                ? "text-emerald-600"
                                                                : "text-slate-500"
                                                        }`}
                                                    >
                                                        {course.active
                                                            ? "Published on Learner My Learning"
                                                            : "Hidden from Learners"}
                                                    </span>
                                                    <a
                                                        href={course.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                                                    >
                                                        <span>Open Link</span>
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                    </a>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </ScrollSection>
                        </motion.div>
                    )}

                    {/* TAB 3: LEARNER PROGRESS & ENROLMENT TRACKER */}
                    {activeTab === "learners" && (
                        <motion.div
                            key="tab-learners"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-6"
                        >
                            <ScrollSection className="space-y-6">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <SectionHeading
                                        title="Learner Progress & Enrolment Tracker"
                                        subtitle={`Inspect enrolled courses, completed syllabus topics (${totalCurriculumModules} curriculum modules total), and moderate completion status.`}
                                    />
                                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                                        <div className="relative flex-1 sm:flex-none">
                                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                            <input
                                                type="text"
                                                value={learnerSearch}
                                                onChange={(e) => setLearnerSearch(e.target.value)}
                                                placeholder="Search student or course..."
                                                className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 w-full sm:w-60"
                                            />
                                        </div>
                                        <div className="relative flex items-center w-full sm:w-auto">
                                            <Filter className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                                            <select
                                                value={learnerRoleFilter}
                                                onChange={(e) => setLearnerRoleFilter(e.target.value)}
                                                className="w-full sm:w-auto pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                            >
                                                <option value="all">All Target Roles</option>
                                                {uniqueLearnerRoles.map((role) => (
                                                    <option key={role} value={role}>
                                                        {role}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white border border-slate-200 rounded-2xl shadow-card overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                                                    <th className="py-3.5 px-5">Learner</th>
                                                    <th className="py-3.5 px-4">Target Role</th>
                                                    <th className="py-3.5 px-4">Enrolled Courses</th>
                                                    <th className="py-3.5 px-4">Completed Topics</th>
                                                    <th className="py-3.5 px-4">Overall Progress</th>
                                                    <th className="py-3.5 px-4">Last Active</th>
                                                    <th className="py-3.5 px-5 text-right">Details</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 text-sm">
                                                {filteredLearners.length === 0 ? (
                                                    <tr>
                                                        <td
                                                            colSpan={7}
                                                            className="py-12 text-center text-slate-500"
                                                        >
                                                            No learners match the current filter.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    filteredLearners.map((learner) => {
                                                        const isExpanded =
                                                            expandedLearnerId === learner.userId;
                                                        return (
                                                            <React.Fragment key={learner.userId}>
                                                                <tr className="hover:bg-slate-50/70 transition-colors">
                                                                    <td className="py-4 px-5">
                                                                        <div className="flex items-center gap-3">
                                                                            <div className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center uppercase">
                                                                                {learner.fullName
                                                                                    .slice(0, 2)
                                                                                    .toUpperCase()}
                                                                            </div>
                                                                            <div>
                                                                                <p className="font-semibold text-slate-900 capitalize">
                                                                                    {learner.fullName}
                                                                                </p>
                                                                                <p className="text-xs text-slate-400">
                                                                                    ID: {learner.userId.slice(0, 8)}
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                    <td className="py-4 px-4">
                                                                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                                                                            {learner.targetRole}
                                                                        </span>
                                                                    </td>
                                                                    <td className="py-4 px-4">
                                                                        <div className="flex flex-wrap gap-1.5 max-w-xs">
                                                                            {learner.enrolledCourses.length ===
                                                                            0 ? (
                                                                                <span className="text-xs text-slate-400">
                                                                                    None yet
                                                                                </span>
                                                                            ) : (
                                                                                learner.enrolledCourses
                                                                                    .slice(0, 2)
                                                                                    .map((ec) => (
                                                                                        <span
                                                                                            key={
                                                                                                ec.programId
                                                                                            }
                                                                                            className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100"
                                                                                        >
                                                                                            {ec.title}
                                                                                        </span>
                                                                                    ))
                                                                            )}
                                                                            {learner.enrolledCourses
                                                                                .length > 2 && (
                                                                                <span className="text-[11px] font-semibold text-slate-500">
                                                                                    +
                                                                                    {learner
                                                                                        .enrolledCourses
                                                                                        .length - 2}{" "}
                                                                                    more
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                    <td className="py-4 px-4 font-medium text-slate-700">
                                                                        {learner.completedTopicsCount}{" "}
                                                                        / {learner.totalTopicsCount}{" "}
                                                                        topics
                                                                    </td>
                                                                    <td className="py-4 px-4">
                                                                        <div className="flex items-center gap-2.5 min-w-[140px]">
                                                                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                                                <div
                                                                                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                                                                                    style={{
                                                                                        width: `${Math.min(
                                                                                            100,
                                                                                            learner.overallProgress
                                                                                        )}%`,
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                            <span className="text-xs font-bold text-slate-700 w-9 text-right">
                                                                                {learner.overallProgress}
                                                                                %
                                                                            </span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="py-4 px-4 text-xs text-slate-500">
                                                                        {formatRelativeOrDate(
                                                                            learner.lastActive
                                                                        )}
                                                                    </td>
                                                                    <td className="py-4 px-5 text-right">
                                                                        <button
                                                                            onClick={() =>
                                                                                setExpandedLearnerId(
                                                                                    isExpanded
                                                                                        ? null
                                                                                        : learner.userId
                                                                                )
                                                                            }
                                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                                                                        >
                                                                            <span>
                                                                                {isExpanded
                                                                                    ? "Hide"
                                                                                    : "Inspect"}
                                                                            </span>
                                                                            {isExpanded ? (
                                                                                <ChevronUp className="w-3.5 h-3.5" />
                                                                            ) : (
                                                                                <ChevronDown className="w-3.5 h-3.5" />
                                                                            )}
                                                                        </button>
                                                                    </td>
                                                                </tr>

                                                                {isExpanded && (
                                                                    <tr className="bg-slate-50/80">
                                                                        <td
                                                                            colSpan={7}
                                                                            className="px-6 py-5"
                                                                        >
                                                                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
                                                                                <div>
                                                                                    <h4 className="text-sm font-semibold text-slate-900">
                                                                                        Completed Syllabus Topics (
                                                                                        {
                                                                                            learner
                                                                                                .completedDetails
                                                                                                .length
                                                                                        }
                                                                                        )
                                                                                    </h4>
                                                                                    <p className="text-xs text-slate-500">
                                                                                        Verify or reset individual ticked syllabus items for{" "}
                                                                                        <span className="capitalize font-medium text-slate-700">
                                                                                            {
                                                                                                learner.fullName
                                                                                            }
                                                                                        </span>
                                                                                        .
                                                                                    </p>
                                                                                </div>

                                                                                {learner.completedDetails
                                                                                    .length > 0 && (
                                                                                    <button
                                                                                        onClick={() =>
                                                                                            void handleLearnerProgressAction(
                                                                                                "reset_student",
                                                                                                learner.userId
                                                                                            )
                                                                                        }
                                                                                        disabled={
                                                                                            learnerActionId ===
                                                                                            `reset_student:${learner.userId}:all`
                                                                                        }
                                                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100 transition-colors disabled:opacity-60"
                                                                                    >
                                                                                        <RotateCcw className="w-3.5 h-3.5" />
                                                                                        Reset All Progress
                                                                                    </button>
                                                                                )}
                                                                            </div>

                                                                            {learner.completedDetails
                                                                                .length === 0 ? (
                                                                                <p className="text-xs text-slate-500 italic">
                                                                                    This student has not ticked any syllabus topics yet.
                                                                                </p>
                                                                            ) : (
                                                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                                                    {learner.completedDetails.map(
                                                                                        (detail) => (
                                                                                            <div
                                                                                                key={
                                                                                                    detail.moduleId
                                                                                                }
                                                                                                className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-3"
                                                                                            >
                                                                                                <div className="min-w-0">
                                                                                                    <p className="text-xs font-semibold text-slate-900 truncate">
                                                                                                        {
                                                                                                            detail.moduleTitle
                                                                                                        }
                                                                                                    </p>
                                                                                                    <p className="text-[11px] text-slate-500 truncate">
                                                                                                        {
                                                                                                            detail.programTitle
                                                                                                        }{" "}
                                                                                                        •{" "}
                                                                                                        {
                                                                                                            detail.pathTitle
                                                                                                        }
                                                                                                    </p>
                                                                                                </div>
                                                                                                <div className="flex items-center gap-1.5 shrink-0">
                                                                                                    <button
                                                                                                        onClick={() =>
                                                                                                            void handleLearnerProgressAction(
                                                                                                                "verify_module",
                                                                                                                learner.userId,
                                                                                                                detail.moduleId
                                                                                                            )
                                                                                                        }
                                                                                                        disabled={
                                                                                                            learnerActionId ===
                                                                                                            `verify_module:${learner.userId}:${detail.moduleId}`
                                                                                                        }
                                                                                                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold hover:bg-emerald-100 transition-colors"
                                                                                                    >
                                                                                                        Verify
                                                                                                    </button>
                                                                                                    <button
                                                                                                        onClick={() =>
                                                                                                            void handleLearnerProgressAction(
                                                                                                                "reset_module",
                                                                                                                learner.userId,
                                                                                                                detail.moduleId
                                                                                                            )
                                                                                                        }
                                                                                                        disabled={
                                                                                                            learnerActionId ===
                                                                                                            `reset_module:${learner.userId}:${detail.moduleId}`
                                                                                                        }
                                                                                                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-semibold hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
                                                                                                    >
                                                                                                        Reset
                                                                                                    </button>
                                                                                                </div>
                                                                                            </div>
                                                                                        )
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                        </td>
                                                                    </tr>
                                                                )}
                                                            </React.Fragment>
                                                        );
                                                    })
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </ScrollSection>
                        </motion.div>
                    )}
                </AnimatePresence>
            )}

            {/* Syllabus Builder Drawer */}
            <AdminSyllabusDrawer
                program={syllabusProgram}
                onClose={() => setSyllabusProgram(null)}
                onMutated={() => fetchAllData(true)}
                onToast={(type, msg) => showToast(msg, type)}
            />

            {/* Create / Edit Curated Course Modal */}
            <AnimatePresence>
                {courseModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 12 }}
                            className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6"
                        >
                            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 font-heading">
                                        {courseForm.id
                                            ? "Edit Curated Course"
                                            : "Post New PrepPilot Course"}
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Published courses appear immediately on the learner /my-learning catalog.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setCourseModalOpen(false)}
                                    className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <form onSubmit={handleSaveCourse} className="mt-5 space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Course Title *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={courseForm.title}
                                        onChange={(e) =>
                                            setCourseForm((f) => ({ ...f, title: e.target.value }))
                                        }
                                        placeholder="e.g., Full Stack System Design & API Architecture"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Description
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={courseForm.description}
                                        onChange={(e) =>
                                            setCourseForm((f) => ({
                                                ...f,
                                                description: e.target.value,
                                            }))
                                        }
                                        placeholder="What skills and interview rounds does this course prepare candidates for?"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Target Role / Domain
                                        </label>
                                        <input
                                            type="text"
                                            value={courseForm.domain}
                                            onChange={(e) =>
                                                setCourseForm((f) => ({
                                                    ...f,
                                                    domain: e.target.value,
                                                }))
                                            }
                                            placeholder="Full Stack Engineer"
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Category
                                        </label>
                                        <select
                                            value={courseForm.category}
                                            onChange={(e) =>
                                                setCourseForm((f) => ({
                                                    ...f,
                                                    category: e.target.value,
                                                }))
                                            }
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        >
                                            {CATEGORY_OPTIONS.map((c) => (
                                                <option key={c} value={c}>
                                                    {c}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Difficulty
                                        </label>
                                        <select
                                            value={courseForm.difficultyLevel}
                                            onChange={(e) =>
                                                setCourseForm((f) => ({
                                                    ...f,
                                                    difficultyLevel: e.target
                                                        .value as DifficultyOption,
                                                }))
                                            }
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        >
                                            {DIFFICULTY_OPTIONS.map((d) => (
                                                <option key={d} value={d}>
                                                    {d}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Duration
                                        </label>
                                        <input
                                            type="text"
                                            value={courseForm.duration}
                                            onChange={(e) =>
                                                setCourseForm((f) => ({
                                                    ...f,
                                                    duration: e.target.value,
                                                }))
                                            }
                                            placeholder="4 weeks"
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Status
                                        </label>
                                        <select
                                            value={courseForm.status}
                                            onChange={(e) =>
                                                setCourseForm((f) => ({
                                                    ...f,
                                                    status: e.target.value as
                                                        | "active"
                                                        | "draft"
                                                        | "inactive",
                                                }))
                                            }
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        >
                                            <option value="active">Active</option>
                                            <option value="draft">Draft</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                    </div>
                                </div>

                                {!courseForm.id && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Initial Learning Path Title (Optional)
                                        </label>
                                        <input
                                            type="text"
                                            value={courseForm.initialPathTitle}
                                            onChange={(e) =>
                                                setCourseForm((f) => ({
                                                    ...f,
                                                    initialPathTitle: e.target.value,
                                                }))
                                            }
                                            placeholder="Core Foundations"
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                    </div>
                                )}

                                <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setCourseModalOpen(false)}
                                        className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={savingCourse}
                                        className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
                                    >
                                        {savingCourse && (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        )}
                                        {courseForm.id ? "Save Changes" : "Publish Course"}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Create / Edit External Resource Modal */}
            <AnimatePresence>
                {externalModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 12 }}
                            className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6"
                        >
                            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 font-heading">
                                        {externalForm.id
                                            ? "Edit External Course"
                                            : "Post External Role Course"}
                                    </h3>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Synced dynamically with resume skill-gap matching on learner /my-learning.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setExternalModalOpen(false)}
                                    className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <form onSubmit={handleSaveExternal} className="mt-5 space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Resource Title *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={externalForm.title}
                                        onChange={(e) =>
                                            setExternalForm((f) => ({
                                                ...f,
                                                title: e.target.value,
                                            }))
                                        }
                                        placeholder="e.g., System Design Primer & Distributed Systems"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Course URL *
                                    </label>
                                    <input
                                        type="url"
                                        required
                                        value={externalForm.url}
                                        onChange={(e) =>
                                            setExternalForm((f) => ({ ...f, url: e.target.value }))
                                        }
                                        placeholder="https://www.coursera.org/..."
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Description
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={externalForm.description}
                                        onChange={(e) =>
                                            setExternalForm((f) => ({
                                                ...f,
                                                description: e.target.value,
                                            }))
                                        }
                                        placeholder="Why should candidates with this skill gap complete this resource?"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Platform
                                        </label>
                                        <select
                                            value={externalForm.platform}
                                            onChange={(e) =>
                                                setExternalForm((f) => ({
                                                    ...f,
                                                    platform: e.target.value as PlatformOption,
                                                }))
                                            }
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        >
                                            {PLATFORM_OPTIONS.map((p) => (
                                                <option key={p} value={p}>
                                                    {p}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Category
                                        </label>
                                        <select
                                            value={externalForm.category}
                                            onChange={(e) =>
                                                setExternalForm((f) => ({
                                                    ...f,
                                                    category: e.target.value as CategoryOption,
                                                }))
                                            }
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        >
                                            {CATEGORY_OPTIONS.map((c) => (
                                                <option key={c} value={c}>
                                                    {c}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Difficulty
                                        </label>
                                        <select
                                            value={externalForm.difficulty}
                                            onChange={(e) =>
                                                setExternalForm((f) => ({
                                                    ...f,
                                                    difficulty: e.target.value as DifficultyOption,
                                                }))
                                            }
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        >
                                            {DIFFICULTY_OPTIONS.map((d) => (
                                                <option key={d} value={d}>
                                                    {d}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Duration
                                        </label>
                                        <input
                                            type="text"
                                            value={externalForm.duration}
                                            onChange={(e) =>
                                                setExternalForm((f) => ({
                                                    ...f,
                                                    duration: e.target.value,
                                                }))
                                            }
                                            placeholder="3 hrs"
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Target Role
                                        </label>
                                        <input
                                            type="text"
                                            value={externalForm.targetRole}
                                            onChange={(e) =>
                                                setExternalForm((f) => ({
                                                    ...f,
                                                    targetRole: e.target.value,
                                                }))
                                            }
                                            placeholder="Full Stack Engineer"
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                            Matched Skill Gap
                                        </label>
                                        <input
                                            type="text"
                                            value={externalForm.matchedSkillGap}
                                            onChange={(e) =>
                                                setExternalForm((f) => ({
                                                    ...f,
                                                    matchedSkillGap: e.target.value,
                                                }))
                                            }
                                            placeholder="SQL Indexing"
                                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                        Skills Covered (comma-separated)
                                    </label>
                                    <input
                                        type="text"
                                        value={externalForm.skillsText}
                                        onChange={(e) =>
                                            setExternalForm((f) => ({
                                                ...f,
                                                skillsText: e.target.value,
                                            }))
                                        }
                                        placeholder="PostgreSQL, Redis, System Design"
                                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    />
                                </div>

                                <div className="flex flex-wrap items-center gap-6 pt-1">
                                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={externalForm.active}
                                            onChange={(e) =>
                                                setExternalForm((f) => ({
                                                    ...f,
                                                    active: e.target.checked,
                                                }))
                                            }
                                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        Active (visible to learners)
                                    </label>
                                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={externalForm.featured}
                                            onChange={(e) =>
                                                setExternalForm((f) => ({
                                                    ...f,
                                                    featured: e.target.checked,
                                                }))
                                            }
                                            className="rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                                        />
                                        Featured Recommendation
                                    </label>
                                </div>

                                <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setExternalModalOpen(false)}
                                        className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={savingExternal}
                                        className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
                                    >
                                        {savingExternal && (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        )}
                                        {externalForm.id ? "Save Changes" : "Publish Resource"}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
