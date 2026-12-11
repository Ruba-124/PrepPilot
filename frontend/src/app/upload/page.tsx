"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { checkApiHealth, createSession, uploadResume, type ResumeUploadResult } from "@/lib/api";
import { Upload, CheckCircle2, ArrowRight, Sparkles, ArrowLeft } from "lucide-react";
import { PageHeader, ScrollSection } from "@/components/MotionPrimitives";

const FALLBACK_USER_ID = "00000000-0000-0000-0000-000000000000";

const ROLE_PRESETS = [
  "Backend Engineer",
  "Full-Stack Engineer",
  "Frontend Engineer",
  "AI / ML Engineer",
  "DevOps / SRE",
  "Systems Engineer",
];

export default function UploadPage() {
  const router = useRouter();
  const [userId, setUserId] = useState(FALLBACK_USER_ID);
  const [role, setRole] = useState("");
  const [domain, setDomain] = useState("");
  const [difficulty, setDifficulty] = useState<"entry" | "mid" | "senior">("mid");
  const [questionCount, setQuestionCount] = useState(5);
  const [file, setFile] = useState<File | null>(null);

  const [uploadingResume, setUploadingResume] = useState(false);
  const [indexingProgress, setIndexingProgress] = useState<string | null>(null);
  const [resumeResult, setResumeResult] = useState<ResumeUploadResult | null>(null);

  const [startingSession, setStartingSession] = useState(false);
  const submitLockRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qRole = params.get("role")?.trim();
      const qFocus = params.get("focus")?.trim();
      if (qRole) setRole(qRole);
      if (qFocus) setDomain(qFocus);
    } catch {
      // ignore URL parsing issues
    }

    fetch("/api/user/me")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.user) {
          setUserId(json.user.id);
          if (json.user.targetRole) {
            setRole((prev) => prev || json.user.targetRole);
          }
        }
      })
      .catch((err) => console.warn("Failed to load user profile:", err));

    checkApiHealth().catch((err) => console.warn("API health check:", err));
  }, []);

  async function handleFileSelect(selectedFile: File | null) {
    if (!selectedFile) return;
    if (selectedFile.type !== "application/pdf") {
      setError("Please upload a PDF document.");
      return;
    }
    setError(null);
    setFile(selectedFile);
    setUploadingResume(true);
    setIndexingProgress("Extracting text from PDF...");

    try {
      setTimeout(() => setIndexingProgress("Semantic chunking into section-aware paragraphs..."), 600);
      setTimeout(() => setIndexingProgress("Generating embeddings via Gemini..."), 1200);
      setTimeout(() => setIndexingProgress("Upserting vectors into database..."), 2000);

      const result = await uploadResume(userId, selectedFile);
      setResumeResult(result);
      setIndexingProgress(null);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to parse and chunk resume.");
      setIndexingProgress(null);
    } finally {
      setUploadingResume(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitLockRef.current || startingSession) return;
    if (!role.trim()) {
      setError("Please enter or select a target role.");
      return;
    }
    submitLockRef.current = true;
    setError(null);
    setStartingSession(true);

    try {
      const useResume = Boolean(resumeResult || file);
      const { session } = await createSession({
        userId,
        role: role.trim(),
        domain: domain.trim() || undefined,
        difficulty,
        useResume,
        questionCount,
      });

      router.push(`/interview/${session.id}`);
    } catch (err) {
      console.error(err);
      submitLockRef.current = false;
      setStartingSession(false);
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate interview questions. Verify backend is running and GEMINI_API_KEY is set."
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-[#0F172A] flex flex-col">
      {/* Top Header */}
      <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 md:px-10 flex items-center justify-between shrink-0 sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              aria-label="Back to Dashboard"
              className="w-8 h-8 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:text-[#4F46E5] hover:border-indigo-200 transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#4F46E5] to-violet-600 flex items-center justify-center text-white shadow-sm shadow-indigo-500/25">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-heading font-bold text-lg tracking-tight text-slate-900">
                PrepPilot
              </span>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition border border-slate-200 px-3.5 py-2 rounded-xl bg-white shadow-xs"
          >
            Dashboard
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-10 flex flex-col gap-8 md:gap-10">
        <PageHeader
          badge={
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#4F46E5] bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
              PHASE 1 · INTERVIEW CALIBRATION
            </span>
          }
          title="Set up your mock interview"
          subtitle="Choose your role, difficulty, and optionally ground questions in your uploaded PDF resume."
        />

        {/* 2-Column Form Layout */}
        <ScrollSection immediate>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left Column: Target Role & Resume Upload */}
            <div className="flex flex-col gap-6">
              {/* Target Role & Presets */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card space-y-3.5">
                <label className="block font-heading text-base font-semibold text-slate-900">
                  Target Role <span className="text-rose-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {ROLE_PRESETS.map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => setRole(preset)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        role === preset
                          ? "bg-[#4F46E5] text-white shadow-xs"
                          : "bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  id="role"
                  required
                  placeholder="Or type custom role title (e.g. Senior Architect)..."
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-xl bg-slate-50/80 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:border-[#4F46E5] focus:outline-none transition"
                />
              </div>

              {/* Seniority Level & Question Volume */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
                {/* Seniority Level */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-3 h-full flex flex-col justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Seniority Level
                  </label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                    {(["entry", "mid", "senior"] as const).map((lvl) => (
                      <button
                        type="button"
                        key={lvl}
                        onClick={() => setDifficulty(lvl)}
                        className={`py-2 text-xs font-semibold capitalize rounded-lg transition ${
                          difficulty === lvl
                            ? "bg-[#4F46E5] text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                        }`}
                      >
                        {lvl === "entry" ? "Entry" : lvl === "mid" ? "Mid" : "Senior"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Question Volume */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-3 h-full flex flex-col justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Question Volume
                  </label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                    {[3, 5, 8].map((count) => (
                      <button
                        type="button"
                        key={count}
                        onClick={() => setQuestionCount(count)}
                        className={`py-2 text-xs font-semibold rounded-lg transition ${
                          questionCount === count
                            ? "bg-[#4F46E5] text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                        }`}
                      >
                        {count} Qs
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Resume Upload Dropzone */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card flex-1 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <label className="block font-heading text-base font-semibold text-slate-900">
                    Resume PDF Upload
                  </label>
                  <span className="text-[10px] font-bold text-[#4F46E5] bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                    AI Grounding Enabled
                  </span>
                </div>

                <div className="relative flex-1 min-h-[140px] rounded-2xl border-2 border-dashed border-slate-200 hover:border-[#4F46E5]/60 p-6 text-center transition bg-slate-50/50 hover:bg-indigo-50/20 flex flex-col items-center justify-center">
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-900">
                      {file ? file.name : "Drop PDF resume here or click to browse"}
                    </p>
                    <p className="text-[11px] text-slate-400">PDF documents up to 10MB</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Session Configuration Preview & Action */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-card h-full flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div>
                  <h2 className="font-heading text-xl font-semibold text-slate-900">
                    Session Configuration
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Review your interview parameters before launching the AI voice room.
                  </p>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex justify-between items-center">
                    <span className="font-medium text-slate-500">Target Role</span>
                    <span className="font-semibold text-[#4F46E5]">{role || "Not specified"}</span>
                  </div>

                  {domain && (
                    <div className="p-3.5 bg-indigo-50/70 rounded-xl border border-indigo-200 flex justify-between items-center gap-2">
                      <span className="font-medium text-indigo-700 shrink-0">Targeted Focus</span>
                      <span className="font-semibold text-indigo-900 truncate">{domain}</span>
                    </div>
                  )}

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex justify-between items-center">
                    <span className="font-medium text-slate-500">Seniority Level</span>
                    <span className="font-semibold text-violet-600 capitalize">{difficulty} Level</span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex justify-between items-center">
                    <span className="font-medium text-slate-500">Questions</span>
                    <span className="font-semibold text-slate-900">{questionCount} Dynamic Scenarios</span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex justify-between items-center">
                    <span className="font-medium text-slate-500">Vector Store</span>
                    <span className="font-semibold text-emerald-600">
                      {resumeResult ? "Resume Indexed" : "Standard Domain Corpus"}
                    </span>
                  </div>
                </div>

                {indexingProgress && (
                  <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-indigo-50 text-[#4F46E5] text-xs font-semibold border border-indigo-100">
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-[#4F46E5] border-t-transparent animate-spin" />
                    <span>{indexingProgress}</span>
                  </div>
                )}

                {resumeResult && (
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Resume indexed into vector store</span>
                    </div>
                    <span className="text-[11px] text-emerald-700 font-bold">
                      {resumeResult.extractedChars} chars
                    </span>
                  </div>
                )}

                {error && (
                  <div className="rounded-xl bg-rose-50 p-3.5 text-xs font-semibold text-rose-700 border border-rose-200">
                    {error}
                  </div>
                )}
              </div>

              {/* Pinned Primary Action Button */}
              <div className="mt-auto pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={startingSession || uploadingResume}
                  className="w-full rounded-xl bg-gradient-to-r from-[#4F46E5] to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white py-3.5 font-semibold text-sm shadow-card transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {startingSession ? (
                    <span>Generating Gemini Interview Questions...</span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Start Mock Interview</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </ScrollSection>
      </main>
    </div>
  );
}
