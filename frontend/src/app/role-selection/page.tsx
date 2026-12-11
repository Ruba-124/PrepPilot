"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Cpu,
  Database,
  FileSearch,
  Map,
  Mic,
  ShieldCheck,
  Sparkles,
  Waypoints,
} from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const VOICE_BAR_HEIGHTS = [14, 24, 18, 28, 20, 26, 16, 22, 12];
const ADMIN_BAR_HEIGHTS = [38, 54, 46, 68, 58, 82, 74, 92];

export default function RoleSelectionPage() {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredPortal, setHoveredPortal] = useState<"learner" | "admin" | null>(null);

  const isLearnerHovered = hoveredPortal === "learner";
  const isAdminHovered = hoveredPortal === "admin";

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex flex-col overflow-hidden">
      {/* 1. Layered Ambient Backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {/* Top-center soft aurora mesh gradient */}
        <div
          className="absolute inset-x-0 top-0 h-[560px]"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 50% -5%, rgba(79, 70, 229, 0.12), rgba(124, 58, 237, 0.10) 42%, rgba(14, 165, 233, 0.08) 72%, transparent 100%)",
          }}
        />

        {/* Architectural 40px SVG grid with radial mask fade */}
        <svg
          className="absolute inset-0 w-full h-full opacity-80"
          style={{
            maskImage:
              "radial-gradient(ellipse 75% 65% at 50% 35%, black 30%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 65% at 50% 35%, black 30%, transparent 100%)",
          }}
        >
          <defs>
            <pattern id="portal-arch-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E2E8F0" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#portal-arch-grid)" />
        </svg>

        {/* Floating ambient light orbs behind main cards */}
        <div className="absolute top-1/3 left-[14%] w-72 h-72 rounded-full bg-indigo-400/15 blur-3xl" />
        <div className="absolute top-[40%] right-[12%] w-80 h-80 rounded-full bg-violet-400/15 blur-3xl" />
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-20 h-16 px-4 sm:px-6 md:px-10 flex items-center shrink-0">
        <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#4F46E5] to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-bold text-lg tracking-tight text-slate-900">
              PrepPilot
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#4F46E5] bg-white/75 backdrop-blur-md border border-slate-200/80 hover:border-indigo-200 px-4 py-2 rounded-xl transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 px-4 sm:px-6 md:px-10 py-6 md:py-12 max-w-5xl w-full mx-auto flex flex-col justify-center gap-8 md:gap-10">
        {/* 2. High-Craft Hero Header (Sequential Mount Choreography) */}
        <div className="text-center space-y-4">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="inline-flex items-center gap-2 text-[11px] font-bold tracking-widest text-[#4F46E5] uppercase bg-white/90 backdrop-blur-xs border border-indigo-200/90 px-3.5 py-1.5 rounded-full shadow-xs"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>AI-POWERED INTERVIEW &amp; CAREER ENGINE</span>
          </motion.div>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.08, ease: EASE_OUT }}
            className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-slate-900 leading-tight"
          >
            Choose how you{" "}
            <span className="bg-gradient-to-r from-[#4F46E5] via-violet-600 to-sky-600 bg-clip-text text-transparent">
              use the platform
            </span>
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.16, ease: EASE_OUT }}
            className="text-slate-500 text-base max-w-xl mx-auto leading-relaxed"
          >
            Enter your personalized workspace for voice mock interviews and ATS resume coaching, or launch the operations console.
          </motion.p>
        </div>

        {/* 3. Interactive Portal Cards with Mini UI Previews */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Card 1 — Candidate & Learner (Featured Primary Portal) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={prefersReducedMotion ? undefined : { y: -6 }}
            transition={{ duration: 0.6, delay: prefersReducedMotion ? 0 : 0.22, ease: EASE_OUT }}
            onHoverStart={() => setHoveredPortal("learner")}
            onHoverEnd={() => setHoveredPortal(null)}
            className="h-full"
          >
            <Link
              href="/login"
              className="group block h-full p-[1px] rounded-3xl bg-gradient-to-b from-indigo-400/50 via-slate-200/80 to-slate-200/80 shadow-xl shadow-indigo-500/5 hover:shadow-2xl hover:shadow-indigo-500/15 transition-shadow"
            >
              <div className="h-full rounded-[23px] bg-white p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  {/* Top Visual Preview Box */}
                  <div className="bg-gradient-to-br from-indigo-50/90 to-violet-50/70 border border-indigo-100/80 rounded-2xl p-4 space-y-3.5 overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <motion.span
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { y: isLearnerHovered ? -2 : 0 }
                        }
                        transition={{ duration: 0.25 }}
                        className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white text-emerald-700 border border-emerald-200/90 shadow-2xs"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        84% Readiness
                      </motion.span>

                      <motion.span
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { y: isLearnerHovered ? -2 : 0 }
                        }
                        transition={{ duration: 0.25, delay: 0.04 }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/95 text-[#4F46E5] border border-indigo-200/90 shadow-2xs"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        ATS Match: 92%
                      </motion.span>
                    </div>

                    {/* Animated Voice-Wave Preview Bar */}
                    <div className="rounded-xl bg-white/90 border border-indigo-100 px-3.5 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#4F46E5] text-white flex items-center justify-center shrink-0 shadow-xs">
                          <Mic className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-slate-900 truncate">
                            AI Voice Interviewer
                          </p>
                          <p className="text-[10px] font-medium text-slate-500 truncate">
                            Evaluating system trade-offs…
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 h-7 shrink-0" aria-hidden="true">
                        {VOICE_BAR_HEIGHTS.map((baseH, idx) => (
                          <motion.span
                            key={idx}
                            animate={
                              prefersReducedMotion
                                ? { height: baseH }
                                : isLearnerHovered
                                ? {
                                    height: [
                                      baseH,
                                      Math.min(28, baseH + 8),
                                      Math.max(8, baseH - 6),
                                      baseH,
                                    ],
                                  }
                                : { height: baseH }
                            }
                            transition={{
                              duration: 0.9,
                              repeat: isLearnerHovered && !prefersReducedMotion ? Infinity : 0,
                              delay: idx * 0.06,
                              ease: "easeInOut",
                            }}
                            style={{ height: baseH }}
                            className="w-1 rounded-full bg-gradient-to-t from-[#4F46E5] to-violet-400"
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="space-y-3">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#4F46E5] bg-indigo-50 border border-indigo-200/80 px-2.5 py-0.5 rounded-full">
                      LEARNER WORKSPACE
                    </span>

                    <div>
                      <h2 className="font-heading text-xl md:text-2xl font-bold text-slate-900 group-hover:text-[#4F46E5] transition-colors">
                        Candidate &amp; Learner
                      </h2>
                      <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                        Practice adaptive voice interviews grounded in your resume, boost your ATS compatibility score, and master skill gaps.
                      </p>
                    </div>

                    {/* 3 Icon-Backed Capability Chips */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200/90 px-2.5 py-1 rounded-lg">
                        <Mic className="w-3.5 h-3.5 text-[#4F46E5]" />
                        Voice AI Mock Interviews
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200/90 px-2.5 py-1 rounded-lg">
                        <FileSearch className="w-3.5 h-3.5 text-[#4F46E5]" />
                        ATS Resume Analyzer
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200/90 px-2.5 py-1 rounded-lg">
                        <Map className="w-3.5 h-3.5 text-[#4F46E5]" />
                        Skill-Gap Roadmaps
                      </span>
                    </div>
                  </div>
                </div>

                {/* Full-Width Primary Gradient CTA with Shine */}
                <div className="mt-auto pt-2">
                  <div className="relative overflow-hidden w-full rounded-xl bg-gradient-to-r from-[#4F46E5] to-violet-600 group-hover:from-indigo-700 group-hover:to-violet-700 text-white py-3.5 px-5 text-sm font-semibold shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all">
                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    <span>Enter Learner Portal</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>

          {/* Card 2 — Platform Admin (Operations Portal) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={prefersReducedMotion ? undefined : { y: -6 }}
            transition={{ duration: 0.6, delay: prefersReducedMotion ? 0 : 0.32, ease: EASE_OUT }}
            onHoverStart={() => setHoveredPortal("admin")}
            onHoverEnd={() => setHoveredPortal(null)}
            className="h-full"
          >
            <Link
              href="/admin/login"
              className="group block h-full p-[1px] rounded-3xl bg-gradient-to-b from-slate-300/70 via-slate-200/70 to-slate-200/70 shadow-lg shadow-slate-900/5 hover:shadow-2xl hover:shadow-slate-900/10 transition-shadow"
            >
              <div className="h-full rounded-[23px] bg-white p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  {/* Top Visual Preview Box */}
                  <div className="bg-gradient-to-br from-slate-100/90 to-zinc-50 border border-slate-200/80 rounded-2xl p-4 space-y-3.5 overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <motion.span
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { y: isAdminHovered ? -2 : 0 }
                        }
                        transition={{ duration: 0.25 }}
                        className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white text-slate-800 border border-slate-200 shadow-2xs"
                      >
                        <BarChart3 className="w-3 h-3 text-slate-600" />
                        128 Active Candidates
                      </motion.span>

                      <motion.span
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { y: isAdminHovered ? -2 : 0 }
                        }
                        transition={{ duration: 0.25, delay: 0.04 }}
                        className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        System Healthy
                      </motion.span>
                    </div>

                    {/* Mini Bar-Chart Analytics Preview */}
                    <div className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-2.5 flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-slate-900 truncate">
                          Cohort Readiness
                        </p>
                        <p className="text-[10px] font-medium text-slate-500 truncate">
                          Live DB &amp; API telemetry
                        </p>
                      </div>

                      <div className="flex items-end gap-1.5 h-8 shrink-0" aria-hidden="true">
                        {ADMIN_BAR_HEIGHTS.map((pct, idx) => (
                          <motion.span
                            key={idx}
                            animate={
                              prefersReducedMotion
                                ? { scaleY: 1 }
                                : { scaleY: isAdminHovered ? 1.12 : 1 }
                            }
                            transition={{
                              duration: 0.28,
                              delay: idx * 0.03,
                              ease: EASE_OUT,
                            }}
                            style={{ height: `${Math.round((pct / 100) * 30)}px`, originY: 1 }}
                            className={`w-1.5 rounded-t-sm ${
                              idx >= 5 ? "bg-emerald-500" : "bg-slate-300 group-hover:bg-slate-500"
                            } transition-colors`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="space-y-3">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
                      ADMINISTRATION
                    </span>

                    <div>
                      <h2 className="font-heading text-xl md:text-2xl font-bold text-slate-900 group-hover:text-slate-700 transition-colors">
                        Platform Admin
                      </h2>
                      <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                        Oversee candidate cohorts, audit AI assessment quality, inspect activity logs, and monitor platform health.
                      </p>
                    </div>

                    {/* 3 Icon-Backed Capability Chips */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200/90 px-2.5 py-1 rounded-lg">
                        <BarChart3 className="w-3.5 h-3.5 text-slate-600" />
                        Cohort Analytics
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200/90 px-2.5 py-1 rounded-lg">
                        <ClipboardList className="w-3.5 h-3.5 text-slate-600" />
                        Assessment Builder
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200/90 px-2.5 py-1 rounded-lg">
                        <ShieldCheck className="w-3.5 h-3.5 text-slate-600" />
                        Audit &amp; System Logs
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dark-Slate CTA Button */}
                <div className="mt-auto pt-2">
                  <div className="w-full rounded-xl bg-slate-900 group-hover:bg-slate-800 text-white py-3.5 px-5 text-sm font-semibold shadow-md shadow-slate-900/10 flex items-center justify-center gap-2 transition-colors">
                    <span>Enter Admin Console</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        </div>

        {/* 4. Trust & Tech Stack Footer Bar */}
        <motion.footer
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.42 }}
          className="pt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-400"
        >
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-slate-400" />
            <span>Powered by Google Gemini</span>
          </span>
          <span className="hidden sm:inline text-slate-300">•</span>
          <span className="inline-flex items-center gap-1.5">
            <Waypoints className="w-3.5 h-3.5 text-slate-400" />
            <span>Pinecone Vector Search</span>
          </span>
          <span className="hidden sm:inline text-slate-300">•</span>
          <span className="inline-flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-slate-400" />
            <span>Supabase PostgreSQL</span>
          </span>
        </motion.footer>
      </main>
    </div>
  );
}
