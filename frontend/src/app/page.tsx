"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import {
  Sparkles,
  Upload,
  MessageSquareText,
  TrendingUp,
  ArrowRight,
  Play,
  FileText,
  Target,
  Brain,
  Layers,
  Mic,
  ShieldCheck,
  User,
  Clock,
  Mail,
  Send,
  Check,
  ArrowUp,
  Cpu,
  Lock,
  Lightbulb,
  Menu,
  X,
} from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const VOICE_WAVE_HEIGHTS = [10, 22, 14, 28, 18, 26, 12, 24, 16, 20, 10];

export default function LandingPage() {
  const prefersReducedMotion = useReducedMotion();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Subtle cursor parallax for floating hero badges
  const heroVisualRef = useRef<HTMLDivElement | null>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 20 });

  const badge1X = useTransform(smoothX, [-1, 1], [-8, 8]);
  const badge1Y = useTransform(smoothY, [-1, 1], [-6, 6]);
  const badge2X = useTransform(smoothX, [-1, 1], [8, -8]);
  const badge2Y = useTransform(smoothY, [-1, 1], [-5, 5]);
  const badge3X = useTransform(smoothX, [-1, 1], [-6, 6]);
  const badge3Y = useTransform(smoothY, [-1, 1], [7, -7]);
  const badge4X = useTransform(smoothX, [-1, 1], [7, -7]);
  const badge4Y = useTransform(smoothY, [-1, 1], [6, -6]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !heroVisualRef.current) return;
    const rect = heroVisualRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleHeroMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail && newsletterEmail.includes("@")) {
      setIsSubscribed(true);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0F172A] font-sans selection:bg-indigo-100 selection:text-indigo-950">
      {/* ============================================================ */}
      {/* 1. STICKY FROSTED GLASS NAVBAR                               */}
      {/* ============================================================ */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#4F46E5] to-[#6D28D9] flex items-center justify-center text-white shadow-sm shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-bold text-lg tracking-tight text-slate-900">
              PrepPilot
            </span>
          </Link>

          {/* Smooth-scroll navigation links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-600">
            <a href="#how-it-works" className="hover:text-[#4F46E5] transition-colors">
              How it works
            </a>
            <a href="#features" className="hover:text-[#4F46E5] transition-colors">
              Features
            </a>
            <a href="#about" className="hover:text-[#4F46E5] transition-colors">
              About
            </a>
          </nav>

          {/* Sign In CTA & Mobile Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/role-selection"
              className="text-xs font-semibold text-slate-800 bg-white border border-slate-200 px-3.5 sm:px-4 py-2 rounded-xl hover:border-indigo-300 hover:text-[#4F46E5] hover:bg-slate-50/80 transition shadow-2xs flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5 text-slate-500" />
              <span>Sign in</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileNavOpen}
              className="md:hidden w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 flex items-center justify-center transition"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden bg-white border-t border-slate-200/80 px-4 sm:px-6"
            >
              <nav className="py-3 flex flex-col gap-1 text-xs font-semibold text-slate-700">
                <a
                  href="#how-it-works"
                  onClick={() => setMobileNavOpen(false)}
                  className="px-3 py-2.5 rounded-xl hover:bg-slate-50 hover:text-[#4F46E5] transition"
                >
                  How it works
                </a>
                <a
                  href="#features"
                  onClick={() => setMobileNavOpen(false)}
                  className="px-3 py-2.5 rounded-xl hover:bg-slate-50 hover:text-[#4F46E5] transition"
                >
                  Features
                </a>
                <a
                  href="#about"
                  onClick={() => setMobileNavOpen(false)}
                  className="px-3 py-2.5 rounded-xl hover:bg-slate-50 hover:text-[#4F46E5] transition"
                >
                  About
                </a>
                <Link
                  href="/role-selection"
                  onClick={() => setMobileNavOpen(false)}
                  className="mt-1 px-3 py-2.5 rounded-xl bg-indigo-50 text-[#4F46E5] font-bold flex items-center justify-between"
                >
                  <span>Choose Portal / Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ============================================================ */}
      {/* 2. HERO SECTION WITH INTERACTIVE PRODUCT WINDOW              */}
      {/* ============================================================ */}
      <section className="relative pt-10 pb-16 md:pt-14 md:pb-24 bg-white overflow-hidden">
        {/* Radial Indigo/Violet Spotlight + Architectural Grid Backdrop */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute inset-x-0 -top-10 h-[540px]"
            style={{
              background:
                "radial-gradient(ellipse 68% 58% at 52% 0%, rgba(79, 70, 229, 0.10), rgba(109, 40, 217, 0.08) 45%, transparent 100%)",
            }}
          />
          <svg
            className="absolute inset-0 w-full h-full opacity-70"
            style={{
              maskImage:
                "radial-gradient(ellipse 75% 65% at 50% 35%, black 25%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 65% at 50% 35%, black 25%, transparent 100%)",
            }}
          >
            <defs>
              <pattern id="hero-arch-dots" width="32" height="32" patternUnits="userSpaceOnUse">
                <circle cx="1.5" cy="1.5" r="1" fill="#CBD5E1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-arch-dots)" />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Hero Content (Left 5 cols) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="lg:col-span-5 space-y-6 text-left"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50/90 border border-indigo-200/80 text-[#4F46E5] text-[11px] font-bold uppercase tracking-wider shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#4F46E5]" />
              <span>AI-Powered Interview Preparation</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-slate-900 leading-[1.12]">
              Prepare smarter.
              <br />
              Interview with{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent">
                confidence.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base font-normal text-[#475569] leading-relaxed max-w-lg">
              Upload your resume and practice personalized AI interviews based on your actual skills, projects, experience and target role. Get real feedback, identify gaps, and improve with confidence.
            </p>

            {/* Action Buttons */}
            <div className="pt-1 flex flex-wrap items-center gap-3.5">
              <Link
                href="/role-selection"
                className="bg-gradient-to-r from-[#4F46E5] to-[#6D28D9] hover:from-indigo-700 hover:to-violet-800 text-white font-semibold text-xs sm:text-sm py-3.5 px-7 rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/25 transition-all duration-200 flex items-center gap-2"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#how-it-works"
                className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-800 font-semibold text-xs sm:text-sm py-3.5 px-5 rounded-xl shadow-xs transition flex items-center gap-2.5"
              >
                <div className="w-5 h-5 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#4F46E5]">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </div>
                <span>See how it works</span>
              </a>
            </div>
          </motion.div>

          {/* Hero Visual Container (Right 7 cols) - Sleek macOS Product Window */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: prefersReducedMotion ? 0 : 0.12, ease: EASE_OUT }}
            className="lg:col-span-7 flex justify-center items-center py-4"
          >
            <div
              ref={heroVisualRef}
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
              className="relative w-full max-w-[600px] mx-auto px-1 py-2 sm:p-7"
            >
              {/* Mobile Pill Row (< sm) */}
              <div className="flex sm:hidden flex-wrap justify-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1 rounded-xl text-[10px] font-semibold text-slate-700 shadow-2xs">
                  <FileText className="w-3 h-3 text-[#4F46E5]" />
                  Resume Analysis
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1 rounded-xl text-[10px] font-semibold text-slate-700 shadow-2xs">
                  <TrendingUp className="w-3 h-3 text-emerald-600" />
                  Performance Feedback
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1 rounded-xl text-[10px] font-semibold text-slate-700 shadow-2xs">
                  <Target className="w-3 h-3 text-sky-600" />
                  Skill Gap Insights
                </span>
              </div>

              {/* Floating Glassmorphic Badge 1: Top-Left */}
              <motion.div
                style={prefersReducedMotion ? undefined : { x: badge1X, y: badge1Y }}
                className="hidden sm:flex absolute top-0 left-0 z-20 items-center gap-2 bg-white/85 border border-slate-200/80 px-3.5 py-2 rounded-2xl shadow-lg shadow-slate-900/5 backdrop-blur-md"
              >
                <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100 text-[#4F46E5] flex items-center justify-center">
                  <FileText className="w-3.5 h-3.5" />
                </div>
                <span className="text-[11px] font-semibold text-slate-800">Resume Analysis</span>
              </motion.div>

              {/* Floating Glassmorphic Badge 2: Bottom-Left */}
              <motion.div
                style={prefersReducedMotion ? undefined : { x: badge2X, y: badge2Y }}
                className="hidden sm:flex absolute bottom-1 left-2 z-20 items-center gap-2 bg-white/85 border border-slate-200/80 px-3.5 py-2 rounded-2xl shadow-lg shadow-slate-900/5 backdrop-blur-md"
              >
                <div className="w-6 h-6 rounded-lg bg-violet-50 border border-violet-100 text-[#6D28D9] flex items-center justify-center">
                  <MessageSquareText className="w-3.5 h-3.5" />
                </div>
                <span className="text-[11px] font-semibold text-slate-800">
                  Personalized Questions
                </span>
              </motion.div>

              {/* Floating Glassmorphic Badge 3: Top-Right */}
              <motion.div
                style={prefersReducedMotion ? undefined : { x: badge3X, y: badge3Y }}
                className="hidden sm:flex absolute top-2 right-0 z-20 items-center gap-2 bg-white/85 border border-slate-200/80 px-3.5 py-2 rounded-2xl shadow-lg shadow-slate-900/5 backdrop-blur-md"
              >
                <div className="w-6 h-6 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
                <span className="text-[11px] font-semibold text-slate-800">
                  Performance Feedback
                </span>
              </motion.div>

              {/* Floating Glassmorphic Badge 4: Bottom-Right */}
              <motion.div
                style={prefersReducedMotion ? undefined : { x: badge4X, y: badge4Y }}
                className="hidden sm:flex absolute bottom-2 right-0 z-20 items-center gap-2 bg-white/85 border border-slate-200/80 px-3.5 py-2 rounded-2xl shadow-lg shadow-slate-900/5 backdrop-blur-md"
              >
                <div className="w-6 h-6 rounded-lg bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center">
                  <Target className="w-3.5 h-3.5" />
                </div>
                <span className="text-[11px] font-semibold text-slate-800">Skill Gap Insights</span>
              </motion.div>

              {/* macOS-Style Browser Frame */}
              <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-indigo-950/10 overflow-hidden">
                {/* Browser Chrome Bar */}
                <div className="h-9 bg-slate-50/90 border-b border-slate-200/80 px-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] border border-black/10" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] border border-black/10" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F] border border-black/10" />
                  </div>

                  <div className="px-3 py-0.5 rounded-md bg-white border border-slate-200/80 text-[10px] font-medium text-slate-400 shadow-2xs">
                    preppilot.ai/interview
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-semibold text-emerald-700">Live</span>
                  </div>
                </div>

                {/* Mockup Screen Content */}
                <div className="bg-[#F8FAFC] text-left font-sans text-slate-900 shadow-inner">
                  {/* Mockup App Header */}
                  <div className="h-9 bg-white border-b border-slate-200/80 px-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded-md bg-gradient-to-tr from-[#4F46E5] to-[#6D28D9] flex items-center justify-center text-white">
                        <Sparkles className="w-2.5 h-2.5" />
                      </div>
                      <span className="font-heading font-bold text-[11px] text-slate-900">
                        PrepPilot
                      </span>
                    </div>

                    <div className="w-5 h-5 rounded-full bg-[#4F46E5] text-white text-[8px] font-bold flex items-center justify-center">
                      JD
                    </div>
                  </div>

                  {/* Mockup App Content Body */}
                  <div className="p-3 grid grid-cols-12 gap-2.5 bg-[#F8FAFC]">
                    {/* Left Navigation Preview */}
                    <div className="col-span-3 bg-white rounded-xl border border-slate-200/80 p-2 space-y-1 text-[9px] font-medium text-slate-500 hidden sm:block shadow-2xs">
                      <div className="px-1.5 py-0.5 text-slate-400 font-bold uppercase text-[7px] tracking-wider">
                        NAVIGATE
                      </div>
                      <div className="px-1.5 py-1 rounded text-slate-600">Dashboard</div>
                      <div className="px-1.5 py-1 rounded-md bg-indigo-50 text-[#4F46E5] font-semibold border border-indigo-100">
                        Interview Practice
                      </div>
                      <div className="px-1.5 py-1 rounded text-slate-600">History</div>
                      <div className="px-1.5 py-1 rounded text-slate-600">Performance</div>
                    </div>

                    {/* Main Interview Practice Area (6 cols) */}
                    <div className="col-span-12 sm:col-span-6 space-y-2">
                      <div>
                        <h4 className="font-heading text-[11px] font-bold text-slate-900">
                          Interview Practice
                        </h4>
                        <p className="text-[8px] text-slate-400 font-medium">
                          Full Stack Engineer Track
                        </p>
                      </div>

                      {/* Question Counter + Timer */}
                      <div className="bg-white rounded-lg border border-slate-200/80 px-2.5 py-1.5 flex items-center justify-between text-[9px] font-semibold text-slate-600 shadow-2xs">
                        <span>Question 3 of 10</span>
                        <div className="flex items-center gap-1 text-[#4F46E5] font-mono text-[9px]">
                          <Clock className="w-2.5 h-2.5" />
                          <span>12:34</span>
                        </div>
                      </div>

                      {/* AI Prompt Box */}
                      <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs space-y-2">
                        <div className="flex items-center gap-1 text-[8px] font-bold text-[#4F46E5] bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100 w-fit">
                          <Brain className="w-2.5 h-2.5 text-[#4F46E5]" />
                          <span>AI Interviewer</span>
                        </div>
                        <p className="text-[10px] font-semibold text-slate-900 leading-snug">
                          &ldquo;Can you walk me through a challenging project you worked on and how you approached it?&rdquo;
                        </p>
                        <div className="bg-slate-50 rounded-lg p-2 border border-slate-200/80 text-[8px] text-slate-400 italic">
                          Type your answer here...
                        </div>
                        <div className="w-full py-1.5 bg-gradient-to-r from-[#4F46E5] to-[#6D28D9] text-white text-[8px] font-semibold rounded-lg shadow-2xs flex items-center justify-center gap-1">
                          <span>Submit Answer</span>
                          <ArrowRight className="w-2.5 h-2.5" />
                        </div>
                      </div>
                    </div>

                    {/* Right Context & Tips (3 cols) */}
                    <div className="col-span-3 space-y-2 hidden sm:block">
                      <div className="bg-white rounded-xl border border-slate-200/80 p-2 space-y-1.5 shadow-2xs">
                        <span className="text-[7px] font-bold uppercase tracking-wider text-slate-400 block">
                          Resume Context
                        </span>
                        <div className="space-y-1 text-[8px] font-semibold text-slate-700">
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5]" />
                            <span>React &amp; TS</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>Node.js APIs</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#6D28D9]" />
                            <span>System Design</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-indigo-50/60 rounded-xl border border-indigo-100 p-2 space-y-1 text-[8px] font-medium text-indigo-950">
                        <span className="font-bold text-[#4F46E5] flex items-center gap-1 uppercase tracking-wider text-[7px]">
                          <Lightbulb className="w-2.5 h-2.5" />
                          Interview Tips
                        </span>
                        <p>✓ Be specific</p>
                        <p>✓ Explain logic</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. HOW IT WORKS (Editorial Step Cards + Progress Line)       */}
      {/* ============================================================ */}
      <section id="how-it-works" className="py-14 md:py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center space-y-10 md:space-y-12">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="max-w-2xl mx-auto space-y-2.5"
          >
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#4F46E5] bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200/80">
              HOW IT WORKS
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
              From your resume to real confidence
            </h2>
            <p className="text-sm text-[#475569]">
              Three simple steps to prepare for your dream role with AI grounding.
            </p>
          </motion.div>

          {/* 3 Editorial Step Cards with Subtle Connector Line */}
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Desktop horizontal connector line */}
            <div
              className="hidden md:block absolute top-14 left-[16%] right-[16%] h-px bg-gradient-to-r from-indigo-200 via-sky-200 to-emerald-200 pointer-events-none"
              aria-hidden="true"
            />

            {/* Step 01 */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: 0, ease: EASE_OUT }}
              className="relative z-10 h-full bg-white border border-slate-200/80 rounded-2xl p-8 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all text-left flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-[#4F46E5] flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#4F46E5] bg-indigo-50/70 px-2.5 py-1 rounded-lg border border-indigo-100">
                    01
                  </span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-slate-900">
                  Upload your resume
                </h3>
                <p className="text-sm text-[#475569] mt-2 leading-relaxed">
                  Share your resume PDF and target role so PrepPilot can extract your skills, projects, and domain focus.
                </p>
              </div>
            </motion.div>

            {/* Step 02 */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: prefersReducedMotion ? 0 : 0.08, ease: EASE_OUT }}
              className="relative z-10 h-full bg-white border border-slate-200/80 rounded-2xl p-8 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all text-left flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center">
                    <MessageSquareText className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50/70 px-2.5 py-1 rounded-lg border border-sky-100">
                    02
                  </span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-slate-900">
                  Practice a personalized interview
                </h3>
                <p className="text-sm text-[#475569] mt-2 leading-relaxed">
                  Answer AI-generated technical and behavioral questions grounded directly in your experience and target domain.
                </p>
              </div>
            </motion.div>

            {/* Step 03 */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: prefersReducedMotion ? 0 : 0.16, ease: EASE_OUT }}
              className="relative z-10 h-full bg-white border border-slate-200/80 rounded-2xl p-8 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all text-left flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50/70 px-2.5 py-1 rounded-lg border border-emerald-100">
                    03
                  </span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-slate-900">
                  Get feedback and improve
                </h3>
                <p className="text-sm text-[#475569] mt-2 leading-relaxed">
                  Receive instant detailed scores, strength analysis, and actionable feedback to boost your interview performance.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. CORE FEATURES — 2x2 ASYMMETRIC BENTO GRID ON #F8FAFC      */}
      {/* ============================================================ */}
      <section id="features" className="py-14 md:py-20 bg-[#F8FAFC] border-y border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10 md:space-y-12">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="text-center max-w-2xl mx-auto space-y-2.5"
          >
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#4F46E5] bg-indigo-50 border border-indigo-200/80 px-3 py-1 rounded-full">
              PLATFORM FEATURES
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
              Engineered for genuine interview readiness
            </h2>
            <p className="text-sm text-[#475569]">
              Powered by Google Gemini 2.5 Flash &amp; Pinecone Vector Search.
            </p>
          </motion.div>

          {/* 2x2 Asymmetric Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Bento 1 (Wide 7 cols): Gemini 2.5 Grounding */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: 0, ease: EASE_OUT }}
              className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-7 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 text-[#4F46E5] flex items-center justify-center">
                  <Brain className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-slate-900">
                  Gemini 2.5 Grounding
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed max-w-lg">
                  Questions are synthesized based on your actual resume projects and technical claimed depth.
                </p>
              </div>

              {/* Mini Grounding Diagram */}
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 shrink-0">
                    Resume Claim
                  </span>
                  <span className="text-[11px] font-medium text-slate-600 truncate">
                    &ldquo;Scaled PostgreSQL read-replicas &amp; Redis caching&rdquo;
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#4F46E5] bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full shrink-0 self-start sm:self-auto">
                  <Sparkles className="w-3 h-3" />
                  Deep Probe Ready
                </span>
              </div>
            </motion.div>

            {/* Bento 2 (5 cols): Pinecone Vector Store */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: prefersReducedMotion ? 0 : 0.08, ease: EASE_OUT }}
              className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-7 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-violet-50 border border-violet-100 text-[#6D28D9] flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-slate-900">
                  Pinecone Vector Store
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Semantic chunking indexes your experience for ultra-fast context retrieval during sessions.
                </p>
              </div>

              {/* Mini Vector Similarity Tags */}
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3.5 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-white border border-violet-200 text-[#6D28D9]">
                  0.94 Experience
                </span>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-[#4F46E5]">
                  0.91 Projects
                </span>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600">
                  0.88 Skills
                </span>
              </div>
            </motion.div>

            {/* Bento 3 (5 cols): Interactive Voice Agent */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: prefersReducedMotion ? 0 : 0.16, ease: EASE_OUT }}
              className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-7 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center">
                  <Mic className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-slate-900">
                  Interactive Voice Agent
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Practice with real-time text-to-speech audio interviewer prompts and spoken answer recognition.
                </p>
              </div>

              {/* Mini Live Waveform Bar */}
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3.5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Speech Active
                </span>
                <div className="flex items-center gap-1 h-7" aria-hidden="true">
                  {VOICE_WAVE_HEIGHTS.map((h, i) => (
                    <motion.span
                      key={i}
                      animate={
                        prefersReducedMotion
                          ? { height: h }
                          : { height: [h, Math.min(28, h + 6), Math.max(8, h - 5), h] }
                      }
                      transition={{
                        duration: 1.4,
                        repeat: Infinity,
                        delay: i * 0.08,
                        ease: "easeInOut",
                      }}
                      style={{ height: h }}
                      className="w-1 rounded-full bg-gradient-to-t from-[#4F46E5] to-sky-400"
                    />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Bento 4 (Wide 7 cols): Skill Gap Remediation */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: prefersReducedMotion ? 0 : 0.24, ease: EASE_OUT }}
              className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-7 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-slate-900">
                  Skill Gap Remediation
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed max-w-lg">
                  Get specific breakdown of what you answered well and where to deepen your domain knowledge.
                </p>
              </div>

              {/* Mini Score Pill & Competency Breakdown */}
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    88 / 100
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    Clarity &amp; Trade-offs
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-1 max-w-[180px]">
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div className="w-[88%] h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-emerald-500" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-700">88%</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 5. THE JOURNEY — ARCHITECTURAL PIPELINE DIAGRAM (`#about`)   */}
      {/* ============================================================ */}
      <section id="about" className="py-14 md:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-10">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="max-w-2xl mx-auto space-y-2.5"
          >
            <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#4F46E5] bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200/80">
              THE JOURNEY
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
              Designed around your career target
            </h2>
            <p className="text-sm text-[#475569]">
              No generic questions. PrepPilot aligns every interview with your specific role goals.
            </p>
          </motion.div>

          {/* Architectural Pipeline Diagram */}
          <div className="bg-[#F8FAFC] rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              {(
                [
                  { label: "Resume", icon: FileText, color: "text-[#4F46E5] bg-indigo-50 border-indigo-100" },
                  { label: "Vector Store", icon: Brain, color: "text-[#6D28D9] bg-violet-50 border-violet-100" },
                  { label: "AI Interview", icon: MessageSquareText, color: "text-sky-600 bg-sky-50 border-sky-100" },
                  { label: "Feedback", icon: TrendingUp, color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
                ] as const
              ).map((node, idx, arr) => {
                const Icon = node.icon;
                return (
                  <div key={node.label} className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto flex-1">
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.5,
                        delay: prefersReducedMotion ? 0 : idx * 0.08,
                        ease: EASE_OUT,
                      }}
                      className="w-full md:w-auto flex-1 bg-white rounded-2xl border border-slate-200/90 px-5 py-4 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all flex items-center justify-center md:justify-start gap-3"
                    >
                      <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${node.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-heading text-xs sm:text-sm font-semibold text-slate-900">
                        {node.label}
                      </span>
                    </motion.div>

                    {/* Animated Connector Line between nodes */}
                    {idx < arr.length - 1 && (
                      <div className="hidden md:flex items-center w-10 shrink-0" aria-hidden="true">
                        <svg viewBox="0 0 40 12" className="w-full h-3 overflow-visible">
                          <line
                            x1="0"
                            y1="6"
                            x2="34"
                            y2="6"
                            stroke="#CBD5E1"
                            strokeWidth="1.5"
                          />
                          <motion.line
                            x1="0"
                            y1="6"
                            x2="34"
                            y2="6"
                            stroke="#4F46E5"
                            strokeWidth="2"
                            strokeDasharray="6 6"
                            animate={
                              prefersReducedMotion ? undefined : { strokeDashoffset: [24, 0] }
                            }
                            transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                          />
                          <path d="M32 2 L38 6 L32 10" fill="none" stroke="#4F46E5" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 6. FINAL CTA BANNER (Dark-Indigo / Obsidian Showcase Card)   */}
      {/* ============================================================ */}
      <section className="py-14 md:py-20 bg-[#F8FAFC] border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-10 md:p-14 shadow-2xl border border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 md:gap-8 overflow-hidden"
          >
            {/* Subtle Radial Glow */}
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl"
              style={{ background: "radial-gradient(circle, rgba(99,102,241,0.35), transparent 70%)" }}
              aria-hidden="true"
            />

            <div className="relative z-10 space-y-3 text-left max-w-xl">
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-indigo-300">
                YOUR RESUME. YOUR ROLE. YOUR INTERVIEW.
              </span>
              <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-white">
                Get job-ready with personalized AI interview practice.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Build confidence. Improve your skills. Take the next step in your career with PrepPilot.
              </p>
            </div>

            <div className="relative z-10 flex flex-col items-center md:items-end gap-2.5 shrink-0">
              <Link
                href="/role-selection"
                className="bg-white hover:bg-indigo-50 text-slate-900 font-semibold text-sm py-3.5 px-8 rounded-xl shadow-lg transition-all duration-200 flex items-center gap-2"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 text-[#4F46E5]" />
              </Link>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Lock className="w-3 h-3 text-emerald-400" />
                Free to get started. No credit card required.
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. DARK OBSIDIAN FOOTER & TECH STACK STRIP                   */}
      {/* ============================================================ */}
      <footer className="bg-[#09090B] text-white border-t border-white/10 pt-14 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Top Feature Highlights Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-12 border-b border-white/10">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center shrink-0">
                <Mic className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Voice &amp; Speech AI</h4>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed mt-0.5">
                  Real-time interactive audio questions and speech-to-text dictation.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                <Brain className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Gemini 2.5 Flash</h4>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed mt-0.5">
                  Deep scoring (0–100), key strengths, and senior candidate model answers.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Pinecone Vector RAG</h4>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed mt-0.5">
                  Semantic chunking grounded in your actual projects and experience.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Role-Based Security</h4>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed mt-0.5">
                  PostgreSQL profiles with strict Admin and User authorization boundaries.
                </p>
              </div>
            </div>
          </div>

          {/* Main Footer Content: Brand + Newsletter + Link Columns */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 py-12 border-b border-white/10">
            {/* Brand & Newsletter (5 cols) */}
            <div className="md:col-span-5 space-y-6">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#4F46E5] to-[#6D28D9] flex items-center justify-center text-white shadow-sm">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="font-heading font-bold text-2xl text-white tracking-tight">
                    PrepPilot
                  </span>
                  <span className="ml-2 text-[10px] font-bold uppercase px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-md">
                    AI Edition
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-sm">
                Next-generation mock interview platform powered by Google Gemini and Pinecone. Practice real-world technical and behavioral rounds customized to your target role and resume.
              </p>

              {/* Newsletter Form */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 max-w-md">
                <div className="flex items-center gap-2 mb-1.5">
                  <Mail className="w-4 h-4 text-indigo-400" />
                  <h5 className="text-xs font-bold text-white">Weekly Interview Challenges</h5>
                </div>
                <p className="text-[11px] text-slate-400 font-medium mb-3">
                  Get high-yield system design and behavioral questions in your inbox.
                </p>
                {isSubscribed ? (
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-3 py-2 rounded-xl">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Thanks for subscribing! Check your inbox soon.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Enter your email"
                      required
                      className="min-w-0 bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400 flex-1"
                    />
                    <button
                      type="submit"
                      className="bg-[#4F46E5] hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-xl transition flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <span>Join</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Links Columns (7 cols) */}
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
              {/* Col 1: Platform */}
              <div className="space-y-3 text-xs">
                <h4 className="font-bold text-indigo-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Platform</span>
                </h4>
                <ul className="space-y-2 font-medium text-slate-400">
                  <li><a href="#features" className="hover:text-white transition">AI Question Engine</a></li>
                  <li><a href="#how-it-works" className="hover:text-white transition">Resume Ingestion</a></li>
                  <li><Link href="/upload" className="hover:text-white transition">Voice Interview Room</Link></li>
                  <li><Link href="/dashboard" className="hover:text-white transition">Performance Analytics</Link></li>
                  <li><Link href="/role-selection" className="hover:text-white transition">Role Presets</Link></li>
                </ul>
              </div>

              {/* Col 2: Tracks */}
              <div className="space-y-3 text-xs">
                <h4 className="font-bold text-indigo-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  <span>Tracks</span>
                </h4>
                <ul className="space-y-2 font-medium text-slate-400">
                  <li><Link href="/role-selection" className="hover:text-white transition">Full-Stack Engineer</Link></li>
                  <li><Link href="/role-selection" className="hover:text-white transition">Generative AI &amp; LLMs</Link></li>
                  <li><Link href="/role-selection" className="hover:text-white transition">Frontend &amp; Performance</Link></li>
                  <li><Link href="/role-selection" className="hover:text-white transition">Cloud &amp; DevOps</Link></li>
                  <li><Link href="/role-selection" className="hover:text-white transition">System Architecture</Link></li>
                </ul>
              </div>

              {/* Col 3: Portals */}
              <div className="space-y-3 text-xs col-span-2 sm:col-span-1">
                <h4 className="font-bold text-indigo-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>Portals</span>
                </h4>
                <ul className="space-y-2 font-medium text-slate-400">
                  <li><Link href="/login" className="hover:text-white transition">Candidate Sign In</Link></li>
                  <li><Link href="/signup" className="hover:text-white transition">Create Free Account</Link></li>
                  <li><Link href="/admin/login" className="hover:text-white transition">Admin Portal</Link></li>
                  <li><Link href="/admin/system" className="hover:text-white transition">System Health</Link></li>
                  <li>
                    <a
                      href="https://github.com/Ruba-124/PrepPilot"
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition inline-flex items-center gap-1.5 text-indigo-300 font-semibold"
                    >
                      <span>GitHub Repo</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar: System Status + Copyright + Scroll-To-Top */}
          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-medium">
            <div className="flex flex-wrap items-center gap-4">
              <p>© {new Date().getFullYear()} PrepPilot. All rights reserved.</p>
              <span className="hidden sm:inline text-slate-700">•</span>
              <div className="inline-flex items-center gap-2 text-[11px] text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-3 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-semibold">All Systems Operational</span>
                <span className="text-slate-600">|</span>
                <span className="text-[10px] text-slate-400">99.9% Uptime</span>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <a
                href="https://github.com/Ruba-124/PrepPilot"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition flex items-center gap-1.5"
                title="View Source on GitHub"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>
                <span>GitHub</span>
              </a>

              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="hover:text-white transition flex items-center gap-1 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 px-2.5 py-1 rounded-lg text-[11px]"
                title="Scroll back to top"
              >
                <span>Top</span>
                <ArrowUp className="w-3 h-3 text-indigo-400" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
