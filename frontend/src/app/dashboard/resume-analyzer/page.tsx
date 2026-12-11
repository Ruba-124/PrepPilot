"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase";
import StudentSidebar from "@/components/StudentSidebar";
import {
  PageHeader,
  ScrollSection,
  SmoothScrollShell,
  StaggerGrid,
  StaggerItem,
} from "@/components/MotionPrimitives";
import type { ResumeAnalysisRecord } from "@/lib/ats-analyzer";
import type { ResumeSectionType, SectionRewriteVariation } from "@/lib/gemini";
import {
  Sparkles,
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  History,
  Trash2,
  Copy,
  Check,
  Target,
  Search,
  Layers,
  RotateCcw,
  X,
  FileSearch,
  ArrowRight,
  Briefcase,
  Wand2,
  Lightbulb,
} from "lucide-react";

const SECTION_IMPROVER_OPTIONS: Array<{
  value: ResumeSectionType;
  label: string;
  suggestionSection: "Summary" | "Projects" | "Experience" | "Skills";
  placeholder: string;
}> = [
  {
    value: "summary",
    label: "Professional Summary",
    suggestionSection: "Summary",
    placeholder:
      "Paste your current resume summary or objective paragraph here...",
  },
  {
    value: "project_bullets",
    label: "Project Description",
    suggestionSection: "Projects",
    placeholder:
      "Paste one of your project descriptions or bullet points here (e.g. Built a web app using React and Node.js...)",
  },
  {
    value: "experience_bullets",
    label: "Experience Bullets",
    suggestionSection: "Experience",
    placeholder:
      "Paste your internship or work experience bullet points here...",
  },
  {
    value: "skills",
    label: "Technical Skills",
    suggestionSection: "Skills",
    placeholder:
      "Paste your skills list/categories here to organize and align them cleanly for ATS parsing...",
  },
];

function extractResumeSectionSnippet(
  resumeText: string | undefined,
  sectionType: ResumeSectionType
): string {
  const text = (resumeText || "").trim();
  if (!text) return "";

  const lines = text.split(/\r?\n/);
  const headingPatterns: Record<ResumeSectionType, RegExp> = {
    summary: /^(summary|professional summary|about|objective|profile)\b/i,
    project_bullets: /^(projects|academic projects|personal projects|key projects)\b/i,
    experience_bullets: /^(experience|work experience|internships|employment)\b/i,
    skills: /^(skills|technical skills|core competencies|tech stack)\b/i,
  };
  const anyHeadingPattern =
    /^(summary|professional summary|about|objective|profile|projects|academic projects|personal projects|key projects|experience|work experience|internships|employment|skills|technical skills|core competencies|tech stack|education|certifications|achievements|awards)\b/i;

  const targetRegex = headingPatterns[sectionType];
  const startIdx = lines.findIndex((line) => targetRegex.test(line.trim()));

  if (startIdx >= 0) {
    const collected: string[] = [];
    for (let i = startIdx + 1; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      if (collected.length > 0 && anyHeadingPattern.test(trimmed) && trimmed.length < 40) {
        break;
      }
      if (trimmed) {
        collected.push(trimmed);
      }
      if (collected.join("\n").length >= 1200) break;
    }
    const snippet = collected.join("\n").trim();
    if (snippet.length >= 15) return snippet;
  }

  return text.slice(0, 700).trim();
}

function renderTextWithPlaceholders(text: string) {
  const parts = text.split(/(\[[A-Za-z0-9%+/.\s-]{1,24}\])/g);
  return parts.map((part, idx) =>
    /^\[[A-Za-z0-9%+/.\s-]{1,24}\]$/.test(part) ? (
      <span
        key={idx}
        className="inline-block px-1.5 py-0.5 mx-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[11px]"
      >
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

const ROLE_PRESETS = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "AI/ML Engineer",
  "DevOps Engineer",
] as const;

const LOADING_STEPS = [
  "Extracting resume text...",
  "Matching role keywords...",
  "Generating ATS report...",
];

interface HistorySummaryItem {
  id: string;
  file_name: string;
  target_role: string;
  has_job_description: boolean;
  ats_score: number;
  score_breakdown: ResumeAnalysisRecord["score_breakdown"];
  created_at: string;
}

interface ExistingResumeInfo {
  available: boolean;
  charCount: number;
  preview: string | null;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getScoreMeta(score: number) {
  if (score >= 75) {
    return {
      label: "Strong Match",
      ringColor: "#10B981",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      textColor: "text-emerald-600",
    };
  }
  if (score >= 55) {
    return {
      label: "Good Foundation",
      ringColor: "#2563EB",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
      textColor: "text-blue-600",
    };
  }
  return {
    label: "Needs Improvement",
    ringColor: "#F43F5E",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    textColor: "text-rose-600",
  };
}

export default function ResumeAnalyzerPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const sectionImproverRef = useRef<HTMLDivElement | null>(null);

  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState<"analyzer" | "history">("analyzer");

  // User profile for header/sidebar
  const [profile, setProfile] = useState<{ fullName: string; targetRole: string } | null>(null);

  // Input Panel State
  const [sourceMode, setSourceMode] = useState<"upload" | "existing">("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [rolePreset, setRolePreset] = useState<string>("Software Engineer");
  const [customRole, setCustomRole] = useState<string>("");
  const [showJobDescription, setShowJobDescription] = useState(false);
  const [jobDescription, setJobDescription] = useState<string>("");

  // Analysis Execution State
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [aiWarning, setAiWarning] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<ResumeAnalysisRecord | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Interactive AI Section Improver State
  const [rewriteSectionType, setRewriteSectionType] = useState<ResumeSectionType>("summary");
  const [rewriteOriginalText, setRewriteOriginalText] = useState<string>("");
  const [rewriteLoading, setRewriteLoading] = useState(false);
  const [rewriteError, setRewriteError] = useState<string | null>(null);
  const [rewriteResult, setRewriteResult] = useState<{
    sectionType: ResumeSectionType;
    targetRole: string;
    originalText: string;
    variations: SectionRewriteVariation[];
    explanation: string;
    aiWarning?: string | null;
  } | null>(null);
  const [copiedVariationIdx, setCopiedVariationIdx] = useState<number | null>(null);

  // History State
  const [history, setHistory] = useState<HistorySummaryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [loadingReportId, setLoadingReportId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [existingResume, setExistingResume] = useState<ExistingResumeInfo>({
    available: false,
    charCount: 0,
    preview: null,
  });

  const fetchUserAndHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const [meRes, histRes] = await Promise.all([
        fetch("/api/user/me"),
        fetch("/api/resume-analyzer/history"),
      ]);

      if (meRes.status === 401 || histRes.status === 401) {
        router.push("/login");
        return;
      }

      const meJson = await meRes.json().catch(() => ({}));
      if (meJson.success && meJson.user) {
        setProfile({
          fullName: meJson.user.fullName || "Learner",
          targetRole: meJson.user.targetRole || "Software Engineer",
        });
      }

      const histJson = await histRes.json().catch(() => ({}));
      if (!histRes.ok || !histJson.success) {
        setHistoryError(histJson.error || "Could not load past resume analyses.");
      } else {
        setHistory(histJson.history || []);
        if (histJson.existingResume) {
          setExistingResume(histJson.existingResume);
        }
      }
    } catch {
      setHistoryError("Network error while loading your resume analyzer history.");
    } finally {
      setHistoryLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchUserAndHistory();
  }, [fetchUserAndHistory]);

  // Multi-step loading feedback cycle while Gemini analyzes
  useEffect(() => {
    if (!analyzing) {
      setLoadingStepIndex(0);
      return;
    }
    const t1 = setTimeout(() => setLoadingStepIndex(1), 900);
    const t2 = setTimeout(() => setLoadingStepIndex(2), 2000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [analyzing]);

  async function handleSignOut() {
    try {
      await fetch("/api/auth/signout", { method: "POST" });
    } catch {}
    const supabase = createSupabaseClient();
    await supabase.auth.signOut();
    router.push("/role-selection");
  }

  function validateAndSetFile(file: File | null) {
    if (!file) return;
    setError(null);

    const lowerName = file.name.toLowerCase();
    const isValidExt = lowerName.endsWith(".pdf") || lowerName.endsWith(".docx");
    if (!isValidExt) {
      setError("Unsupported file type. Please upload a .pdf or .docx resume.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size exceeds 5MB. Please upload a smaller PDF or DOCX file.");
      return;
    }

    setSelectedFile(file);
    setSourceMode("upload");
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0] || null;
    validateAndSetFile(dropped);
  }

  const effectiveTargetRole = rolePreset === "Custom Role" ? customRole.trim() : rolePreset;

  async function handleAnalyzeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!effectiveTargetRole || effectiveTargetRole.length < 2) {
      setError("Please select a target job role or enter a custom role title.");
      return;
    }

    if (sourceMode === "upload" && !selectedFile) {
      setError("Please upload a PDF or DOCX resume file (or select your saved resume).");
      return;
    }

    if (sourceMode === "existing" && !existingResume.available) {
      setError("No saved resume found in your profile. Please upload a PDF or DOCX file.");
      return;
    }

    if (jobDescription.trim().length > 0 && jobDescription.trim().length < 20) {
      setError("Job description is too short. Paste at least 20 characters or clear it.");
      return;
    }

    setAnalyzing(true);

    try {
      const formData = new FormData();
      formData.append("targetRole", effectiveTargetRole);
      if (jobDescription.trim()) {
        formData.append("jobDescription", jobDescription.trim());
      }
      if (sourceMode === "upload" && selectedFile) {
        formData.append("file", selectedFile);
      } else {
        formData.append("useExistingResume", "true");
      }

      const res = await fetch("/api/resume-analyzer/analyze", {
        method: "POST",
        body: formData,
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.success || !data.analysis) {
        setError(data.error || "Failed to analyze resume. Please check your file and try again.");
        return;
      }

      setActiveReport(data.analysis);
      setAiWarning(data.aiWarning || null);
      setRewriteResult(null);
      setRewriteError(null);
      setRewriteOriginalText(
        extractResumeSectionSnippet(data.analysis.resume_text, rewriteSectionType)
      );
      setActiveTab("analyzer");
      await fetchUserAndHistory();
    } catch {
      setError("Network error while communicating with the Resume Analyzer service.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleLoadHistoryReport(id: string) {
    setLoadingReportId(id);
    setError(null);
    setAiWarning(null);
    try {
      const res = await fetch(`/api/resume-analyzer/history?id=${encodeURIComponent(id)}`);
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success || !data.analysis) {
        setError(data.error || "Could not load selected analysis report.");
        return;
      }
      setActiveReport(data.analysis);
      setRewriteResult(null);
      setRewriteError(null);
      setRewriteOriginalText(
        extractResumeSectionSnippet(data.analysis.resume_text, rewriteSectionType)
      );
      setActiveTab("analyzer");
    } catch {
      setError("Network error loading saved report.");
    } finally {
      setLoadingReportId(null);
    }
  }

  async function handleDeleteHistoryReport(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    setDeletingId(id);
    try {
      const res = await fetch(`/api/resume-analyzer/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) {
        setHistoryError(data.error || "Failed to delete analysis record.");
        return;
      }
      setHistory((prev) => prev.filter((item) => item.id !== id));
      if (activeReport?.id === id) {
        setActiveReport(null);
        setRewriteResult(null);
        setRewriteError(null);
        setRewriteOriginalText("");
      }
    } catch {
      setHistoryError("Network error deleting analysis record.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleCopyRewrite(text: string, idx: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 1800);
    } catch {}
  }

  async function handleCopyVariation(text: string, idx: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedVariationIdx(idx);
      setTimeout(() => setCopiedVariationIdx(null), 1800);
    } catch {}
  }

  function handleSelectImproverSection(
    sectionType: ResumeSectionType,
    scrollIntoView = false
  ) {
    setRewriteSectionType(sectionType);
    setRewriteError(null);
    if (activeReport?.resume_text) {
      const snippet = extractResumeSectionSnippet(activeReport.resume_text, sectionType);
      if (snippet) {
        setRewriteOriginalText(snippet);
      }
    }
    if (scrollIntoView) {
      setTimeout(() => {
        sectionImproverRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }

  async function handleRewriteSectionSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeReport) return;

    setRewriteError(null);
    const trimmed = rewriteOriginalText.trim();
    if (trimmed.length < 15) {
      setRewriteError("Please paste or enter at least 15 characters from your resume section.");
      return;
    }

    setRewriteLoading(true);
    try {
      const res = await fetch("/api/resume-analyzer/rewrite-section", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          analysisId: activeReport.id,
          sectionType: rewriteSectionType,
          originalText: trimmed,
          targetRole: activeReport.target_role,
          jobDescription: activeReport.job_description || undefined,
        }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !Array.isArray(data.variations)) {
        setRewriteError(data.error || "Failed to generate improved variations. Please retry.");
        return;
      }

      setRewriteResult({
        sectionType: data.sectionType || rewriteSectionType,
        targetRole: data.targetRole || activeReport.target_role,
        originalText: data.originalText || trimmed,
        variations: data.variations,
        explanation: data.explanation || "",
        aiWarning: data.aiWarning || null,
      });
    } catch {
      setRewriteError("Network error while contacting the AI Resume Section Improver.");
    } finally {
      setRewriteLoading(false);
    }
  }

  const rawFullName = profile?.fullName || "Learner";
  const fullName = rawFullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ") || "Learner";
  const initials =
    fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "LN";

  const scoreMeta = activeReport ? getScoreMeta(activeReport.ats_score) : null;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = activeReport
    ? circumference - (activeReport.ats_score / 100) * circumference
    : circumference;

  const breakdownRows = activeReport
    ? [
        { label: "Technical Skills Match", value: activeReport.score_breakdown?.technical_skills ?? 0 },
        { label: "Projects Relevance", value: activeReport.score_breakdown?.projects_relevance ?? 0 },
        { label: "Experience Relevance", value: activeReport.score_breakdown?.experience_relevance ?? 0 },
        { label: "ATS Formatting", value: activeReport.score_breakdown?.formatting ?? 0 },
        { label: "Keywords Match", value: activeReport.score_breakdown?.keywords_match ?? 0 },
      ]
    : [];

  return (
    <SmoothScrollShell>
      <div className="min-h-screen bg-[#F8FAFC] font-sans text-[#0F172A] flex flex-col lg:flex-row">
        {/* Shared Left Sidebar */}
        <StudentSidebar
          fullName={fullName}
          targetRole={profile?.targetRole}
          onSignOut={handleSignOut}
        />

        {/* Main Content Container */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen bg-[#F8FAFC]">
          {/* Top Header */}
          <header className="hidden lg:flex h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 lg:px-10 items-center justify-between shrink-0 sticky top-0 z-10">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
              <FileSearch className="w-4 h-4 text-[#4F46E5]" />
              <span>Resume Analyzer &amp; Role ATS Checker</span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/upload"
                className="rounded-xl bg-gradient-to-r from-[#4F46E5] to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-3.5 py-2 text-xs font-semibold shadow-card transition flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span className="hidden sm:inline">+ Start Mock Interview</span>
                <span className="sm:hidden">Interview</span>
              </Link>

              <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#4F46E5] to-violet-600 text-white font-bold text-[11px] flex items-center justify-center shadow-xs">
                  {initials}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-semibold text-slate-900 leading-none capitalize">{fullName}</p>
                  <p className="text-[10px] font-medium text-slate-400 mt-0.5">Learner</p>
                </div>
              </div>
            </div>
          </header>

          {/* Main Viewport */}
          <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 md:py-10 flex flex-col gap-8 md:gap-12 max-w-7xl mx-auto w-full min-w-0">
            {/* Page Banner & View Switcher */}
            <PageHeader
              badge={
                <>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#4F46E5] bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                    ATS COMPATIBILITY ENGINE
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Hybrid Rule + Gemini AI Audit
                  </span>
                </>
              }
              title="Resume Analyzer & Role ATS Score"
              subtitle="Benchmark your PDF or DOCX resume against target engineering roles or exact job postings."
              rightSlot={
                <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200/80 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setActiveTab("analyzer")}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                      activeTab === "analyzer"
                        ? "bg-white text-[#4F46E5] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Target className="w-4 h-4" />
                    <span>Analyzer &amp; Report</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("history")}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                      activeTab === "history"
                        ? "bg-white text-[#4F46E5] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <History className="w-4 h-4" />
                    <span>History ({history.length})</span>
                  </button>
                </div>
              }
            />

          {/* ANALYZER & REPORT TAB */}
          {activeTab === "analyzer" && (
            <ScrollSection immediate className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* LEFT: INPUT PANEL + COMPACT HISTORY LIST (4 cols on XL) */}
              <div className="xl:col-span-4 space-y-6 min-w-0">
                <form
                  onSubmit={handleAnalyzeSubmit}
                  className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-base md:text-lg font-semibold text-slate-900 flex items-center gap-2">
                      <Upload className="w-4 h-4 text-[#4F46E5]" />
                      <span>1. Resume &amp; Role Target</span>
                    </h2>
                    <span className="text-[10px] font-bold text-slate-400">PDF / DOCX · Max 5MB</span>
                  </div>

                  {/* Source Mode Toggle if saved resume exists */}
                  {existingResume.available && (
                    <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                      <button
                        type="button"
                        onClick={() => setSourceMode("upload")}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-black transition ${
                          sourceMode === "upload"
                            ? "bg-white text-blue-700 shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Upload New File
                      </button>
                      <button
                        type="button"
                        onClick={() => setSourceMode("existing")}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-black transition ${
                          sourceMode === "existing"
                            ? "bg-white text-blue-700 shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Saved Profile Resume
                      </button>
                    </div>
                  )}

                  {/* Drag-and-drop Upload Box OR Saved Resume Card */}
                  {sourceMode === "upload" ? (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`relative rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 ${
                        isDragging
                          ? "border-blue-600 bg-blue-50/70"
                          : selectedFile
                          ? "border-emerald-300 bg-emerald-50/40"
                          : "border-slate-200 bg-slate-50/60 hover:border-blue-400 hover:bg-blue-50/20"
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={(e) => validateAndSetFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />

                      {selectedFile ? (
                        <>
                          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="max-w-full px-2">
                            <p className="text-xs font-black text-slate-900 truncate">
                              {selectedFile.name}
                            </p>
                            <p className="text-[11px] font-bold text-emerald-700 mt-0.5">
                              {formatFileSize(selectedFile.size)} · Ready to analyze
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedFile(null);
                              if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-red-600 mt-1"
                          >
                            <X className="w-3 h-3" />
                            <span>Remove file</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
                            <Upload className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs font-extrabold text-slate-900">
                              Drop PDF or DOCX resume here
                            </p>
                            <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                              or click to browse from your computer (max 5MB)
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-blue-900 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-blue-600" />
                          Using Saved Profile Resume
                        </span>
                        <span className="text-[10px] font-extrabold text-blue-700 bg-white px-2 py-0.5 rounded-md border border-blue-100">
                          {existingResume.charCount} chars
                        </span>
                      </div>
                      {existingResume.preview && (
                        <p className="text-[11px] font-medium text-slate-600 line-clamp-3 leading-relaxed">
                          {existingResume.preview}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Target Job Role Selector */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="targetRoleSelect"
                      className="block text-xs font-extrabold uppercase tracking-wider text-slate-700"
                    >
                      Target Job Role <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      <select
                        id="targetRoleSelect"
                        value={rolePreset}
                        onChange={(e) => setRolePreset(e.target.value)}
                        className="w-full rounded-xl bg-slate-50 border border-slate-200 pl-9 pr-3 py-2 text-xs font-bold text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-none transition"
                      >
                        {ROLE_PRESETS.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                        <option value="Custom Role">Custom Role...</option>
                      </select>
                    </div>

                    {rolePreset === "Custom Role" && (
                      <input
                        type="text"
                        required
                        value={customRole}
                        onChange={(e) => setCustomRole(e.target.value)}
                        placeholder="Enter target role (e.g. Cloud Security Engineer)"
                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none transition mt-1.5"
                      />
                    )}
                  </div>

                  {/* Collapsible Job Description */}
                  <div className="border border-slate-200/90 rounded-2xl overflow-hidden bg-slate-50/40">
                    <button
                      type="button"
                      onClick={() => setShowJobDescription((prev) => !prev)}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-700 hover:bg-slate-100/60 transition text-left"
                    >
                      <span>Paste Job Description (Recommended for exact match)</span>
                      {showJobDescription ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {showJobDescription && (
                      <div className="p-3 pt-0 space-y-1.5">
                        <textarea
                          rows={5}
                          value={jobDescription}
                          onChange={(e) => setJobDescription(e.target.value)}
                          placeholder="Paste responsibilities, required skills, and preferred qualifications from the job posting..."
                          className="w-full rounded-xl bg-white border border-slate-200 p-2.5 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-blue-600 focus:outline-none transition"
                        />
                        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400">
                          <span>{jobDescription.trim().length} characters</span>
                          {jobDescription && (
                            <button
                              type="button"
                              onClick={() => setJobDescription("")}
                              className="text-rose-600 hover:underline font-bold"
                            >
                              Clear JD
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Submit Button & Multi-Step Loading State */}
                  <button
                    type="submit"
                    disabled={analyzing}
                    className="w-full rounded-xl bg-gradient-to-r from-[#4F46E5] to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white py-3 px-4 text-xs font-semibold shadow-card transition flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {analyzing ? (
                      <>
                        <RotateCcw className="w-4 h-4 animate-spin" />
                        <span>{LOADING_STEPS[loadingStepIndex]}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Analyze Resume</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  {analyzing && (
                    <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3 space-y-2">
                      {LOADING_STEPS.map((stepLabel, idx) => {
                        const isDone = idx < loadingStepIndex;
                        const isCurrent = idx === loadingStepIndex;
                        return (
                          <div
                            key={stepLabel}
                            className={`flex items-center gap-2 text-[11px] font-bold ${
                              isCurrent
                                ? "text-blue-700"
                                : isDone
                                ? "text-emerald-700"
                                : "text-slate-400"
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            ) : isCurrent ? (
                              <span className="w-3.5 h-3.5 rounded-full border-2 border-blue-600 border-t-transparent animate-spin shrink-0" />
                            ) : (
                              <span className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" />
                            )}
                            <span>{stepLabel}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </form>

                {/* Recent History Sidebar Widget (Quick Access on Desktop) */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-blue-600" />
                      Recent Analyses
                    </h3>
                    {history.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab("history")}
                        className="text-[11px] font-bold text-blue-600 hover:underline"
                      >
                        View all
                      </button>
                    )}
                  </div>

                  {historyLoading ? (
                    <div className="space-y-2 animate-pulse">
                      <div className="h-12 rounded-xl bg-slate-100" />
                      <div className="h-12 rounded-xl bg-slate-100" />
                    </div>
                  ) : history.length === 0 ? (
                    <p className="text-xs font-medium text-slate-400 py-3 text-center">
                      No past ATS reports yet. Run your first check above.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {history.slice(0, 4).map((item) => {
                        const meta = getScoreMeta(item.ats_score);
                        const isSelected = activeReport?.id === item.id;
                        return (
                          <div
                            key={item.id}
                            onClick={() => handleLoadHistoryReport(item.id)}
                            className={`rounded-xl p-2.5 border transition cursor-pointer flex items-center justify-between gap-2 ${
                              isSelected
                                ? "bg-blue-50/70 border-blue-300"
                                : "bg-slate-50/70 border-slate-200/80 hover:bg-slate-100/80"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-slate-900 truncate">
                                {item.target_role}
                              </p>
                              <p className="text-[10px] font-semibold text-slate-400 truncate">
                                {item.file_name} · {new Date(item.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <span
                              className={`text-[11px] font-black px-2 py-0.5 rounded-lg border shrink-0 ${meta.badgeClass}`}
                            >
                              {loadingReportId === item.id ? "…" : `${item.ats_score}%`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT: ANALYSIS REPORT VIEW (8 cols on XL) */}
              <div className="xl:col-span-8 space-y-6 min-w-0">
                {!activeReport ? (
                  <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-4 shadow-card">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center">
                      <FileSearch className="w-7 h-7" />
                    </div>
                    <div className="max-w-md space-y-1.5">
                      <h2 className="font-heading text-xl font-semibold text-slate-900">
                        Upload Your Resume to Generate a Role ATS Report
                      </h2>
                      <p className="text-xs font-medium text-slate-500 leading-relaxed">
                        PrepPilot combines deterministic ATS formatting and keyword rules with
                        Google Gemini review to surface missing skills, section gaps, and concrete
                        bullet rewrites without inventing fake experience.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-xl pt-2 text-left">
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                        <p className="text-[11px] font-black text-slate-800">1. ATS Score Gauge</p>
                        <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
                          0–100 score across 5 weighted dimensions
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                        <p className="text-[11px] font-black text-slate-800">2. Keyword Gap Scan</p>
                        <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
                          Matched vs missing role & JD skills
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                        <p className="text-[11px] font-black text-slate-800">3. Section Rewrites</p>
                        <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
                          Summary, Skills, Projects & Experience
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {aiWarning && (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs text-amber-950 flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-black">
                              Deterministic ATS Rule Mode Active
                            </p>
                            <p className="font-medium text-amber-900 mt-0.5 leading-relaxed">
                              {aiWarning} Showing PrepPilot&apos;s rule-based keyword matching, section
                              detection, and formatting audit instead.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setAiWarning(null)}
                          className="text-amber-700 hover:text-amber-950 p-1 rounded-lg"
                          aria-label="Dismiss notice"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* 1. HERO ATS SCORE CARD */}
                    <ScrollSection immediate>
                      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow flex flex-col sm:flex-row items-center gap-6">
                      {/* Circular Progress Gauge */}
                      <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                        <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                          <circle
                            cx="60"
                            cy="60"
                            r={radius}
                            fill="none"
                            stroke="#E2E8F0"
                            strokeWidth="10"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r={radius}
                            fill="none"
                            stroke={scoreMeta?.ringColor || "#2563EB"}
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            className="transition-all duration-700"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className={`text-3xl font-black leading-none ${scoreMeta?.textColor}`}>
                            {activeReport.ats_score}
                          </span>
                          <span className="text-[10px] font-extrabold text-slate-400 mt-1">
                            OUT OF 100
                          </span>
                        </div>
                      </div>

                      {/* Score Context & Disclaimer */}
                      <div className="flex-1 text-center sm:text-left space-y-2">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <span
                            className={`text-xs font-black px-2.5 py-0.5 rounded-full border ${scoreMeta?.badgeClass}`}
                          >
                            {scoreMeta?.label}
                          </span>
                          <span className="text-xs font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                            Target: {activeReport.target_role}
                          </span>
                        </div>

                        <h2 className="text-lg font-black text-slate-900">
                          {activeReport.file_name}
                        </h2>

                        <p className="text-xs font-medium text-slate-500 leading-relaxed">
                          This is a <strong>PrepPilot estimated ATS compatibility score</strong>{" "}
                          combining deterministic formatting and keyword rules with Gemini AI role-fit
                          analysis. Evaluated on{" "}
                          {new Date(activeReport.created_at).toLocaleString("en-US", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                          .
                        </p>

                        <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <button
                            type="button"
                            onClick={() => handleSelectImproverSection("summary", true)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-1.5 text-xs font-black transition"
                          >
                            <Wand2 className="w-3.5 h-3.5" />
                            <span>Improve Section with AI</span>
                          </button>
                        </div>
                      </div>
                    </div>
                    </ScrollSection>

                    {/* 2. SCORE BREAKDOWN BARS */}
                    <ScrollSection>
                      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow space-y-4">
                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-blue-600" />
                        Category Score Breakdown
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3.5">
                        {breakdownRows.map((row) => {
                          const barColor =
                            row.value >= 75
                              ? "bg-emerald-500"
                              : row.value >= 55
                              ? "bg-blue-600"
                              : "bg-rose-500";
                          const valColor =
                            row.value >= 75
                              ? "text-emerald-700"
                              : row.value >= 55
                              ? "text-blue-700"
                              : "text-rose-700";

                          return (
                            <div key={row.label} className="space-y-1">
                              <div className="flex items-center justify-between text-xs font-bold">
                                <span className="text-slate-700">{row.label}</span>
                                <span className={`font-black ${valColor}`}>{row.value}%</span>
                              </div>
                              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200/60">
                                <div
                                  style={{ width: `${Math.max(row.value, 4)}%` }}
                                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    </ScrollSection>

                    {/* 3. STRENGTHS & WEAKNESSES (2-COLUMN GRID) */}
                    <ScrollSection>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                        <div className="bg-white rounded-2xl border border-emerald-200/80 p-6 md:p-7 shadow-card h-full flex flex-col justify-between space-y-3">
                        <h3 className="text-xs font-black uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          Role Strengths ({activeReport.strengths.length})
                        </h3>
                        {activeReport.strengths.length === 0 ? (
                          <p className="text-xs text-slate-400">No strengths recorded.</p>
                        ) : (
                          <ul className="space-y-2">
                            {activeReport.strengths.map((s, idx) => (
                              <li
                                key={idx}
                                className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-2.5 text-xs font-semibold text-slate-800 flex items-start gap-2"
                              >
                                <span className="text-emerald-600 font-black mt-0.5">✓</span>
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="bg-white rounded-2xl border border-amber-200/80 p-6 md:p-7 shadow-card h-full flex flex-col justify-between space-y-3">
                        <h3 className="text-xs font-black uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                          Weaknesses & Role Gaps ({activeReport.weaknesses.length})
                        </h3>
                        {activeReport.weaknesses.length === 0 ? (
                          <p className="text-xs text-slate-400">No major weaknesses flagged.</p>
                        ) : (
                          <ul className="space-y-2">
                            {activeReport.weaknesses.map((w, idx) => (
                              <li
                                key={idx}
                                className="rounded-xl bg-rose-50/50 border border-rose-100 p-2.5 text-xs font-semibold text-slate-800 flex items-start gap-2"
                              >
                                <span className="text-rose-600 font-black mt-0.5">!</span>
                                <span>{w}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                    </ScrollSection>

                    {/* 4. KEYWORD GAP COMPARISON */}
                    <ScrollSection>
                      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card hover:shadow-cardHover transition-shadow space-y-4">
                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                        <Search className="w-4 h-4 text-blue-600" />
                        Keyword Gap Comparison
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="rounded-xl bg-emerald-50/40 border border-emerald-200/70 p-4 space-y-2.5">
                          <p className="text-xs font-black text-emerald-800">
                            Keywords Found in Resume (
                            {activeReport.missing_keywords?.found_keywords?.length || 0})
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {(activeReport.missing_keywords?.found_keywords || []).length === 0 ? (
                              <span className="text-xs text-slate-400">No role keywords matched.</span>
                            ) : (
                              activeReport.missing_keywords.found_keywords.map((kw, idx) => (
                                <span
                                  key={idx}
                                  className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-800 text-[11px] font-bold"
                                >
                                  ✓ {kw}
                                </span>
                              ))
                            )}
                          </div>
                        </div>

                        <div className="rounded-xl bg-amber-50/50 border border-amber-200/80 p-4 space-y-2.5">
                          <p className="text-xs font-black text-amber-900">
                            Missing Role Keywords to Consider Adding (
                            {activeReport.missing_keywords?.missing_keywords?.length || 0})
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {(activeReport.missing_keywords?.missing_keywords || []).length === 0 ? (
                              <span className="text-xs text-emerald-700 font-bold">
                                Great coverage—all core role keywords were detected!
                              </span>
                            ) : (
                              activeReport.missing_keywords.missing_keywords.map((kw, idx) => (
                                <span
                                  key={idx}
                                  className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 text-[11px] font-bold"
                                >
                                  + {kw}
                                </span>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    </ScrollSection>

                    {/* 5. SECTION-BY-SECTION IMPROVEMENT SUGGESTIONS */}
                    <ScrollSection>
                      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card space-y-4">
                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-indigo-600" />
                        Section-by-Section Improvement Suggestions
                      </h3>

                      {activeReport.improvement_suggestions.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          No section rewrite suggestions generated.
                        </p>
                      ) : (
                        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                          {activeReport.improvement_suggestions.map((item, idx) => (
                            <StaggerItem key={idx} className="h-full">
                            <div
                              className="h-full rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-2.5 flex flex-col justify-between"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 border border-indigo-200">
                                    {item.section}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const mapped =
                                        SECTION_IMPROVER_OPTIONS.find(
                                          (opt) => opt.suggestionSection === item.section
                                        )?.value || "summary";
                                      handleSelectImproverSection(mapped, true);
                                    }}
                                    className="inline-flex items-center gap-1 text-[10px] font-black text-indigo-700 hover:text-indigo-900 hover:underline transition"
                                  >
                                    <Wand2 className="w-3 h-3" />
                                    <span>Improve with AI</span>
                                  </button>
                                </div>
                                <div>
                                  <p className="text-[11px] font-extrabold text-rose-700">
                                    What to Address:
                                  </p>
                                  <p className="text-xs font-semibold text-slate-800 mt-0.5">
                                    {item.issue}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[11px] font-extrabold text-blue-700">
                                    How to Improve:
                                  </p>
                                  <p className="text-xs font-medium text-slate-600 mt-0.5 leading-relaxed">
                                    {item.suggestion}
                                  </p>
                                </div>
                              </div>

                              {item.example_rewrite && (
                                <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1.5 mt-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
                                      Suggested Rewrite
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyRewrite(item.example_rewrite!, idx)}
                                      className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-blue-700 transition"
                                    >
                                      {copiedIndex === idx ? (
                                        <>
                                          <Check className="w-3 h-3 text-emerald-600" />
                                          <span className="text-emerald-600">Copied</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="w-3 h-3" />
                                          <span>Copy</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <p className="text-xs font-medium text-slate-700 leading-relaxed italic">
                                    &ldquo;{item.example_rewrite}&rdquo;
                                  </p>
                                </div>
                              )}
                            </div>
                            </StaggerItem>
                          ))}
                        </StaggerGrid>
                      )}
                    </div>
                    </ScrollSection>

                    {/* 5B. INTERACTIVE AI RESUME SECTION IMPROVER */}
                    <ScrollSection>
                    <div
                      id="ai-section-improver"
                      ref={sectionImproverRef}
                      className="bg-white rounded-2xl border border-indigo-200/90 p-6 md:p-7 shadow-card space-y-5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                              Interactive AI Editor
                            </span>
                            <span className="text-[11px] font-bold text-slate-500">
                              Role: {activeReport.target_role}
                            </span>
                          </div>
                          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                            <Wand2 className="w-4 h-4 text-indigo-600" />
                            <span>Improve Section with AI</span>
                          </h3>
                          <p className="text-xs font-medium text-slate-500">
                            Paste or tweak any weak section below. PrepPilot rewrites it for{" "}
                            <strong className="text-slate-700">{activeReport.target_role}</strong>{" "}
                            without inventing fake companies, skills, or metrics.
                          </p>
                        </div>

                        {activeReport.resume_text && (
                          <button
                            type="button"
                            onClick={() =>
                              setRewriteOriginalText(
                                extractResumeSectionSnippet(
                                  activeReport.resume_text,
                                  rewriteSectionType
                                )
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition self-start sm:self-center shrink-0"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Auto-fill from Resume</span>
                          </button>
                        )}
                      </div>

                      <form onSubmit={handleRewriteSectionSubmit} className="space-y-4">
                        {/* Section Selector */}
                        <div className="space-y-1.5">
                          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
                            Select Resume Section
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {SECTION_IMPROVER_OPTIONS.map((opt) => {
                              const active = rewriteSectionType === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => handleSelectImproverSection(opt.value, false)}
                                  className={`px-3 py-2 rounded-xl border text-xs font-extrabold transition text-center ${
                                    active
                                      ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Editable Original Textarea */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <label
                              htmlFor="rewriteOriginalInput"
                              className="block text-xs font-extrabold uppercase tracking-wider text-slate-700"
                            >
                              Your Current Resume Text
                            </label>
                            <span className="text-[11px] font-semibold text-slate-400">
                              {rewriteOriginalText.trim().length} / 6000 chars
                            </span>
                          </div>
                          <textarea
                            id="rewriteOriginalInput"
                            rows={5}
                            value={rewriteOriginalText}
                            onChange={(e) => setRewriteOriginalText(e.target.value)}
                            placeholder={
                              SECTION_IMPROVER_OPTIONS.find((o) => o.value === rewriteSectionType)
                                ?.placeholder
                            }
                            className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs font-medium text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-600 focus:outline-none transition leading-relaxed"
                          />
                        </div>

                        {rewriteError && (
                          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{rewriteError}</span>
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <p className="text-[11px] font-semibold text-slate-500">
                            Missing metrics are marked with{" "}
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[10px]">
                              [X%]
                            </span>{" "}
                            or{" "}
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[10px]">
                              [N users]
                            </span>{" "}
                            so you never submit fabricated numbers.
                          </p>
                          <button
                            type="submit"
                            disabled={rewriteLoading}
                            className="rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white px-4 py-2.5 text-xs font-black shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60 shrink-0"
                          >
                            {rewriteLoading ? (
                              <>
                                <RotateCcw className="w-4 h-4 animate-spin" />
                                <span>Generating Improved Version...</span>
                              </>
                            ) : (
                              <>
                                <Wand2 className="w-4 h-4" />
                                <span>Generate Improved Version</span>
                              </>
                            )}
                          </button>
                        </div>
                      </form>

                      {/* Side-by-Side Comparison & AI Variations Output */}
                      {rewriteResult && (
                        <div className="space-y-4 pt-3 border-t border-slate-200/80">
                          {rewriteResult.aiWarning && (
                            <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-3 flex items-start gap-2.5 text-xs text-amber-950">
                              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                              <div>
                                <p className="font-black">Rule-Based Cleanup Fallback Used</p>
                                <p className="font-medium text-amber-900 mt-0.5 leading-relaxed">
                                  {rewriteResult.aiWarning}
                                </p>
                              </div>
                            </div>
                          )}

                          {rewriteResult.explanation && (
                            <div className="rounded-xl bg-indigo-50/70 border border-indigo-200/80 p-3.5 flex items-start gap-2.5">
                              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                              <div>
                                <p className="text-[11px] font-black uppercase tracking-wider text-indigo-800">
                                  What Was Improved
                                </p>
                                <p className="text-xs font-medium text-slate-700 mt-0.5 leading-relaxed">
                                  {rewriteResult.explanation}
                                </p>
                              </div>
                            </div>
                          )}

                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                            {/* Original Text Column */}
                            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 flex flex-col justify-between space-y-3">
                              <div className="space-y-2">
                                <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-slate-200 text-slate-700">
                                  Original Draft
                                </span>
                                <p className="text-xs font-medium text-slate-600 whitespace-pre-wrap leading-relaxed">
                                  {rewriteResult.originalText}
                                </p>
                              </div>
                              <p className="text-[10px] font-bold text-slate-400">
                                Compare phrasing & clarity against the AI options →
                              </p>
                            </div>

                            {/* 2 AI-Improved Variations */}
                            {rewriteResult.variations.map((variant, vIdx) => (
                              <div
                                key={vIdx}
                                className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 ${
                                  vIdx === 0
                                    ? "border-emerald-200 bg-emerald-50/30"
                                    : "border-blue-200 bg-blue-50/30"
                                }`}
                              >
                                <div className="space-y-2.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${
                                        vIdx === 0
                                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                          : "bg-blue-100 text-blue-800 border-blue-200"
                                      }`}
                                    >
                                      {variant.label}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopyVariation(variant.rewritten_text, vIdx)
                                      }
                                      className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 px-2.5 py-1 text-[10px] font-black text-slate-700 hover:text-blue-700 transition shadow-2xs"
                                    >
                                      {copiedVariationIdx === vIdx ? (
                                        <>
                                          <Check className="w-3 h-3 text-emerald-600" />
                                          <span className="text-emerald-600">Copied!</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="w-3 h-3" />
                                          <span>Copy to Clipboard</span>
                                        </>
                                      )}
                                    </button>
                                  </div>

                                  <div className="rounded-xl bg-white border border-slate-200/90 p-3 text-xs font-medium text-slate-800 whitespace-pre-wrap leading-relaxed">
                                    {renderTextWithPlaceholders(variant.rewritten_text)}
                                  </div>
                                </div>

                                {variant.metric_tip && (
                                  <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-2.5 flex items-start gap-2">
                                    <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                                    <p className="text-[11px] font-semibold text-amber-900 leading-relaxed">
                                      <strong className="font-black">Metric Tip:</strong>{" "}
                                      {variant.metric_tip}
                                    </p>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    </ScrollSection>
                  </>
                )}
              </div>
            </ScrollSection>
          )}

          {/* ANALYSIS HISTORY TAB */}
          {activeTab === "history" && (
            <ScrollSection immediate className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <History className="w-4 h-4 text-blue-600" />
                    Saved Resume ATS History ({history.length})
                  </h2>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    Click any previous report to reload its full breakdown, keywords, and rewrite suggestions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchUserAndHistory}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition self-start sm:self-auto"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${historyLoading ? "animate-spin" : ""}`} />
                  <span>Refresh</span>
                </button>
              </div>

              {historyError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{historyError}</span>
                </div>
              )}

              {historyLoading ? (
                <div className="space-y-3 animate-pulse">
                  <div className="h-20 rounded-2xl bg-slate-100" />
                  <div className="h-20 rounded-2xl bg-slate-100" />
                </div>
              ) : history.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
                  <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                  <h3 className="text-sm font-black text-slate-900">No Saved Analyses Yet</h3>
                  <p className="text-xs font-medium text-slate-500 max-w-sm mx-auto">
                    Run your first role-based ATS check to store your score history and track resume improvements over time.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("analyzer")}
                    className="mt-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition shadow-xs"
                  >
                    Analyze a Resume
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => {
                    const meta = getScoreMeta(item.ats_score);
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleLoadHistoryReport(item.id)}
                        className="rounded-2xl border border-slate-200/90 bg-slate-50/70 hover:bg-white hover:border-blue-300 p-4 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-black text-slate-900">
                              {item.target_role}
                            </span>
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                            {item.has_job_description && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                                Custom JD Matched
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-semibold text-slate-500 truncate">
                            File: <strong className="text-slate-700">{item.file_name}</strong> ·{" "}
                            {new Date(item.created_at).toLocaleString("en-US", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                          <div
                            className={`px-3 py-1.5 rounded-xl border text-xs font-black ${meta.badgeClass}`}
                          >
                            {loadingReportId === item.id ? "Loading..." : `${item.ats_score} / 100`}
                          </div>
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={(e) => handleDeleteHistoryReport(item.id, e)}
                            className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition disabled:opacity-50"
                            title="Delete Analysis"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollSection>
          )}
        </main>
      </div>
    </div>
    </SmoothScrollShell>
  );
}
