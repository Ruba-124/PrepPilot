"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { completeSession, getSession, submitAnswer, type Question, type Answer } from "@/lib/api";
import { recordSessionInStorage } from "@/lib/dashboard-storage";
import { PageHeader, ScrollSection } from "@/components/MotionPrimitives";
import { Sparkles, Mic, Volume2, VolumeX, RotateCcw, ArrowRight, CheckCircle2, AlertTriangle, BookOpen, Lightbulb } from "lucide-react";

export default function InterviewPage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const [role, setRole] = useState<string>("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const answerTextRef = useRef(answerText);
  const baseTextRef = useRef("");

  useEffect(() => {
    answerTextRef.current = answerText;
  }, [answerText]);

  const [result, setResult] = useState<Answer | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittingStage, setSubmittingStage] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Resume snippet accordion
  const [showSnippet, setShowSnippet] = useState(false);

  // Timer
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(true);

  // Voice Mode & Text-to-Speech (Agent speaks)
  const [voiceMode, setVoiceMode] = useState(true);
  const [isAgentSpeaking, setIsAgentSpeaking] = useState(false);
  const [speechRate] = useState(1.0);
  const [autoListenAfterQuestion, setAutoListenAfterQuestion] = useState(true);
  const [hasStartedVoiceSession, setHasStartedVoiceSession] = useState(false);

  // Speech Recognition (Candidate speaks)
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    router.prefetch("/dashboard");
    let active = true;
    getSession(params.sessionId)
      .then(async (data) => {
        if (!active) return;
        if (data.session?.status === "completed") {
          setFinishing(true);
          router.replace("/dashboard");
          return;
        }
        const loadedQuestions = data.questions || [];
        const firstUnansweredIndex = loadedQuestions.findIndex(
          (q) => !q.answers || q.answers.length === 0
        );
        if (loadedQuestions.length > 0 && firstUnansweredIndex === -1) {
          // All questions already answered — finalize and go straight to dashboard
          setFinishing(true);
          try {
            await completeSession(params.sessionId);
          } catch {}
          router.replace("/dashboard");
          return;
        }
        setQuestions(loadedQuestions);
        setRole(data.session.role);
        if (firstUnansweredIndex > 0) {
          setIndex(firstUnansweredIndex);
        }
      })
      .catch((err) => {
        if (!active) return;
        console.error(err);
        setError("Failed to load interview session.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.sessionId, router]);

  // Check speech recognition support
  useEffect(() => {
    if (typeof window !== "undefined") {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const win = window as any;
      const SpeechClass = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechClass) {
        setSpeechSupported(true);
        const recognizer = new SpeechClass();
        recognizer.continuous = true;
        recognizer.interimResults = true;
        recognizer.lang = "en-US";

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        recognizer.onresult = (event: any) => {
          let finalTranscript = "";
          let interimTranscript = "";

          for (let i = 0; i < event.results.length; i++) {
            const item = event.results[i];
            if (item.isFinal) {
              finalTranscript += item[0].transcript + " ";
            } else {
              interimTranscript += item[0].transcript;
            }
          }

          const base = baseTextRef.current ? baseTextRef.current.trim() : "";
          const spoken = (finalTranscript + interimTranscript).trim();
          const combined = base && spoken ? `${base} ${spoken}` : base || spoken;
          setAnswerText(combined);
        };

        recognizer.onerror = (err: unknown) => {
          console.warn("Speech recognition error:", err);
          setIsListening(false);
          baseTextRef.current = answerTextRef.current;
        };

        recognizer.onend = () => {
          setIsListening(false);
          baseTextRef.current = answerTextRef.current;
        };

        recognitionRef.current = recognizer;
      }
    }
  }, []);

  // Timer ticker
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerActive && !result) {
      interval = setInterval(() => {
        setSecondsElapsed((sec) => sec + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerActive, result]);

  // Voice Output (Agent Speaks)
  const speakText = useCallback(
    (textToSpeak: string, onEndCallback?: () => void) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = speechRate;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            (v.name.includes("Natural") ||
              v.name.includes("Google") ||
              v.name.includes("Samantha") ||
              v.name.includes("Premium") ||
              v.name.includes("Daniel"))
        ) || voices.find((v) => v.lang.startsWith("en"));

      if (preferred) {
        utterance.voice = preferred;
      }

      utterance.onstart = () => {
        setIsAgentSpeaking(true);
      };

      utterance.onend = () => {
        setIsAgentSpeaking(false);
        if (onEndCallback) onEndCallback();
      };

      utterance.onerror = () => {
        setIsAgentSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    },
    [speechRate]
  );

  const stopAgentSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsAgentSpeaking(false);
    }
  }, []);

  const current = questions[index];

  // Auto-speak question when question changes or when session begins
  useEffect(() => {
    if (current && voiceMode && hasStartedVoiceSession && !result && !finishing) {
      // Small pause before speaking
      const timeout = setTimeout(() => {
        speakText(current.prompt, () => {
          // If auto-listen is on, start user mic
          if (autoListenAfterQuestion && recognitionRef.current) {
            try {
              baseTextRef.current = answerTextRef.current;
              recognitionRef.current.start();
              setIsListening(true);
            } catch (e) {
              console.warn("Auto mic trigger error:", e);
            }
          }
        });
      }, 400);

      return () => {
        clearTimeout(timeout);
        stopAgentSpeech();
      };
    }
  }, [index, current, voiceMode, hasStartedVoiceSession, autoListenAfterQuestion, speakText, stopAgentSpeech, result, finishing]);

  function startVoiceExperience() {
    setHasStartedVoiceSession(true);
    if (current) {
      speakText(current.prompt, () => {
        if (autoListenAfterQuestion && recognitionRef.current) {
          try {
            baseTextRef.current = answerTextRef.current;
            recognitionRef.current.start();
            setIsListening(true);
          } catch (e) {
            console.warn("Mic start error:", e);
          }
        }
      });
    }
  }

  function replayQuestionAudio() {
    if (!current) return;
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    speakText(current.prompt, () => {
      if (autoListenAfterQuestion && recognitionRef.current) {
        try {
          baseTextRef.current = answerTextRef.current;
          recognitionRef.current.start();
          setIsListening(true);
        } catch (e) {
          console.warn("Auto mic error:", e);
        }
      }
    });
  }

  function toggleSpeech() {
    if (!recognitionRef.current) return;
    const rec = recognitionRef.current;
    if (isListening) {
      rec.stop();
      setIsListening(false);
      baseTextRef.current = answerTextRef.current;
    } else {
      stopAgentSpeech();
      try {
        baseTextRef.current = answerTextRef.current;
        rec.start();
        setIsListening(true);
      } catch (e) {
        console.warn("Start speech error:", e);
      }
    }
  }

  useEffect(() => {
    if (!submitting) {
      setSubmittingStage(0);
      return;
    }
    const t1 = setTimeout(() => setSubmittingStage(1), 500);
    const t2 = setTimeout(() => setSubmittingStage(2), 1400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [submitting]);

  async function handleSubmit() {
    if (!current || !answerText.trim()) return;
    stopAgentSpeech();
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    setSubmitting(true);
    setError(null);

    try {
      const { answer } = await submitAnswer({
        questionId: current.id,
        sessionId: params.sessionId,
        answerText: answerText.trim(),
      });
      setResult(answer);
      setIsTimerActive(false);

      // Optional: speak coaching summary if voice mode enabled
      if (voiceMode && answer.score != null) {
        const spokenFeedback = `You scored ${Math.round(answer.score)} out of 100. ${
          answer.feedback ? answer.feedback.slice(0, 180) : ""
        }`;
        setTimeout(() => speakText(spokenFeedback), 500);
      }
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to evaluate answer. Please verify your GEMINI_API_KEY in backend/.env"
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleNext() {
    if (finishing) return;
    stopAgentSpeech();
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsListening(false);
    }

    if (index + 1 < questions.length) {
      setResult(null);
      setAnswerText("");
      baseTextRef.current = "";
      setShowSnippet(false);
      setSecondsElapsed(0);
      setIsTimerActive(true);
      setIndex(index + 1);
      return;
    }

    // Last question completed — keep current evaluation visible while saving and redirecting to dashboard
    setFinishing(true);
    setIsTimerActive(false);
    try {
      const completed = await completeSession(params.sessionId);
      if (completed?.session) {
        const updatedQuestions = questions.map((q) =>
          q.id === current?.id && result
            ? { ...q, answers: [...(q.answers || []), result] }
            : q
        );
        const allAnswers = updatedQuestions.flatMap((q) => q.answers || []);
        recordSessionInStorage({
          ...completed.session,
          questions: updatedQuestions,
          allAnswers,
        });
      }
    } catch (err) {
      console.warn("Could not finalize interview session cleanly:", err);
    }
    router.replace("/dashboard");
    router.refresh();
  }

  function handleTryAgain() {
    stopAgentSpeech();
    setResult(null);
    setIsTimerActive(true);
  }

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading || (finishing && !current)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-slate-700 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#4F46E5] border-t-transparent" />
          <p className="text-sm font-medium text-slate-500">
            {finishing ? "Redirecting to your dashboard…" : "Preparing your voice interview room…"}
          </p>
        </div>
      </main>
    );
  }

  if (error && !current) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 text-slate-900 font-sans">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-7 text-center shadow-card">
          <p className="font-heading text-lg font-semibold text-slate-900">Session Error</p>
          <p className="mt-2 text-sm text-rose-600">{error}</p>
          <Link
            href="/upload"
            className="mt-6 inline-block rounded-xl bg-[#4F46E5] px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 transition"
          >
            Start New Session
          </Link>
        </div>
      </main>
    );
  }

  if (!current) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-slate-700 font-sans">
        <div className="text-center bg-white border border-slate-200 rounded-2xl p-8 shadow-card">
          <p className="text-sm text-slate-500">No questions found for this session.</p>
          <Link href="/upload" className="mt-4 inline-block text-sm font-semibold text-[#4F46E5] hover:underline">
            ← Back to Setup
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex flex-col">
      {/* Top Sticky Header */}
      <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 md:px-10 flex items-center justify-between shrink-0 sticky top-0 z-30">
        <div className="mx-auto flex max-w-5xl items-center justify-between w-full gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#4F46E5] to-violet-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <Link href="/dashboard" className="font-heading font-bold text-base tracking-tight text-slate-900 hover:text-[#4F46E5] transition shrink-0">
              PrepPilot
            </Link>
            <span className="text-slate-300 hidden sm:inline">/</span>
            <span className="text-xs font-semibold text-slate-500 truncate max-w-[110px] sm:max-w-none hidden sm:inline">
              {role || "Mock Interview"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Voice Mode Toggle */}
            <button
              type="button"
              onClick={() => {
                if (isAgentSpeaking) stopAgentSpeech();
                setVoiceMode(!voiceMode);
              }}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
                voiceMode
                  ? "bg-indigo-50 text-[#4F46E5] border-indigo-200"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              }`}
            >
              {voiceMode ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{voiceMode ? "Voice Agent Active" : "Voice Agent Muted"}</span>
            </button>

            {/* Pacing Timer */}
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-1.5 border border-slate-200 font-mono text-xs text-slate-700">
              <span className="h-2 w-2 rounded-full bg-[#4F46E5] animate-pulse" />
              {formatTimer(secondsElapsed)}
            </div>

            <Link
              href="/dashboard"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition border border-slate-200 px-3.5 py-1.5 rounded-xl bg-white shadow-xs"
            >
              Exit
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 md:px-10 py-6 md:py-10 flex flex-col gap-8">
        {/* Voice Interview Start Gate */}
        {!hasStartedVoiceSession && (
          <ScrollSection immediate>
            <div className="rounded-2xl border border-indigo-200/80 bg-white p-6 md:p-8 text-center shadow-card">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 text-[#4F46E5]">
                <Mic className="w-7 h-7" />
              </div>
              <h2 className="mt-4 font-heading text-xl md:text-2xl font-semibold text-slate-900">
                Interactive AI Voice Interview
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 leading-relaxed">
                Your AI Interviewer will speak questions out loud and listen to your spoken answers. Click below to begin the live dialogue.
              </p>
              <button
                onClick={startVoiceExperience}
                className="mt-5 rounded-xl bg-gradient-to-r from-[#4F46E5] to-violet-600 hover:from-indigo-700 hover:to-violet-700 px-6 py-3 text-sm font-semibold text-white shadow-card transition"
              >
                Start Speaking with Interviewer →
              </button>
            </div>
          </ScrollSection>
        )}

        {/* AI Agent Persona Stage */}
        <ScrollSection immediate>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                {/* Agent Avatar / Indicator */}
                <div
                  className={`relative flex h-12 w-12 items-center justify-center rounded-2xl border transition-all ${
                    isAgentSpeaking
                      ? "border-indigo-400 bg-indigo-50 ring-4 ring-indigo-500/15"
                      : isListening
                      ? "border-emerald-400 bg-emerald-50 ring-4 ring-emerald-500/15"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  {isAgentSpeaking ? (
                    <div className="flex items-end gap-0.5 h-5">
                      <span className="h-2.5 w-1 bg-[#4F46E5] animate-bounce rounded-full" style={{ animationDelay: "0ms" }} />
                      <span className="h-5 w-1 bg-[#4F46E5] animate-bounce rounded-full" style={{ animationDelay: "150ms" }} />
                      <span className="h-4 w-1 bg-[#4F46E5] animate-bounce rounded-full" style={{ animationDelay: "300ms" }} />
                      <span className="h-2 w-1 bg-[#4F46E5] animate-bounce rounded-full" style={{ animationDelay: "450ms" }} />
                    </div>
                  ) : isListening ? (
                    <div className="flex items-end gap-0.5 h-5">
                      <span className="h-3 w-1 bg-emerald-500 animate-pulse rounded-full" />
                      <span className="h-5 w-1 bg-emerald-500 animate-pulse rounded-full" />
                      <span className="h-2 w-1 bg-emerald-500 animate-pulse rounded-full" />
                    </div>
                  ) : (
                    <Sparkles className="w-5 h-5 text-[#4F46E5]" />
                  )}
                </div>

                <div>
                  <p className="font-heading text-sm font-semibold text-slate-900">AI Hiring Lead</p>
                  <p className="text-xs mt-0.5">
                    {isAgentSpeaking ? (
                      <span className="text-[#4F46E5] font-semibold animate-pulse">Speaking question out loud…</span>
                    ) : isListening ? (
                      <span className="text-emerald-600 font-semibold animate-pulse">Listening to your answer…</span>
                    ) : submitting ? (
                      <span className="text-amber-600 font-semibold animate-pulse">Analyzing with Gemini…</span>
                    ) : (
                      <span className="text-slate-500">Ready for your answer</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Audio Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={replayQuestionAudio}
                  title="Listen to question again"
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-[#4F46E5] hover:border-indigo-200 transition"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Replay Question</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAutoListenAfterQuestion(!autoListenAfterQuestion)}
                  title="Toggle whether microphone automatically opens after question ends"
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    autoListenAfterQuestion
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-50 text-slate-500"
                  }`}
                >
                  Auto-Mic: {autoListenAfterQuestion ? "ON" : "OFF"}
                </button>
              </div>
            </div>
          </div>
        </ScrollSection>

        {/* Question Header & Prompt Card */}
        <ScrollSection immediate className="rounded-2xl border border-slate-200 bg-white p-6 md:p-7 shadow-card space-y-4">
          <PageHeader
            badge={
              <>
                <span className="text-xs font-bold uppercase tracking-wider text-[#4F46E5] bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                  Question {index + 1} of {questions.length}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-600 border border-slate-200">
                  {current.category || "General"}
                </span>
                {current.tailored_from_resume && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Grounded in Pinecone Resume Chunk
                  </span>
                )}
              </>
            }
            title={<span className="text-2xl md:text-3xl">{current.prompt}</span>}
          />

          {/* Expandable resume grounding snippet */}
          {current.resume_snippet && (
            <div className="pt-2">
              <button
                onClick={() => setShowSnippet(!showSnippet)}
                className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5] hover:text-indigo-700 transition"
              >
                <span>{showSnippet ? "▾ Hide Resume Excerpt" : "▸ View Resume Excerpt that inspired this question"}</span>
              </button>
              {showSnippet && (
                <div className="mt-2 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold text-[#4F46E5]">Resume Excerpt: </span>
                  {current.resume_snippet}
                </div>
              )}
            </div>
          )}

          {/* Input Phase */}
          {!result ? (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="relative">
                <textarea
                  value={answerText}
                  onChange={(e) => {
                    setAnswerText(e.target.value);
                    baseTextRef.current = e.target.value;
                  }}
                  rows={7}
                  placeholder="Speak out loud into your microphone, or type your response here..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/15 leading-relaxed transition"
                />

                {/* Voice Speech Recognition Button */}
                {speechSupported && (
                  <div className="absolute bottom-4 right-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleSpeech}
                      title={isListening ? "Stop voice dictation" : "Start voice dictation"}
                      className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition shadow-sm ${
                        isListening
                          ? "bg-rose-600 text-white animate-pulse ring-4 ring-rose-500/20"
                          : "bg-white text-slate-700 hover:text-[#4F46E5] border border-slate-200 hover:border-indigo-200"
                      }`}
                    >
                      <span className={`inline-block h-2.5 w-2.5 rounded-full ${isListening ? "bg-white" : "bg-rose-500"}`} />
                      {isListening ? "Listening (Click to Stop)" : "Speak Answer"}
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-slate-500">
                    {answerText.trim() ? `${answerText.trim().split(/\s+/).length} words recorded` : "Speak clearly into your microphone or type your response"}
                  </span>
                  {answerText.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setAnswerText("");
                        baseTextRef.current = "";
                      }}
                      className="text-xs font-semibold text-rose-600 hover:underline transition cursor-pointer"
                    >
                      Clear text
                    </button>
                  )}
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={submitting || !answerText.trim()}
                  className="rounded-xl bg-gradient-to-r from-[#4F46E5] to-violet-600 hover:from-indigo-700 hover:to-violet-700 px-6 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 shadow-card"
                >
                  {submitting
                    ? submittingStage === 0
                      ? "Submitting answer..."
                      : submittingStage === 1
                      ? "Evaluating technical depth..."
                      : "Generating coaching feedback..."
                    : "Submit Answer"}
                </button>
              </div>

              {submitting && (
                <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-5 space-y-3 animate-pulse">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
                      {submittingStage === 0
                        ? "Step 1/3 · Analyzing answer structure..."
                        : submittingStage === 1
                        ? "Step 2/3 · Checking rubric & technical depth..."
                        : "Step 3/3 · Preparing score & exemplar feedback..."}
                    </span>
                    <div className="h-4 w-16 rounded-full bg-indigo-200/70" />
                  </div>
                  <div className="h-3 w-3/4 rounded bg-slate-200/80" />
                  <div className="h-3 w-1/2 rounded bg-slate-200/70" />
                </div>
              )}
            </div>
          ) : (
            /* Evaluation Results Phase */
            <div className="pt-4 border-t border-slate-100 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
                      Gemini Interview Evaluation
                    </span>
                    <p className="mt-1 font-heading text-xl font-semibold text-slate-900">
                      {result.score != null && result.score >= 85
                        ? "Outstanding Response"
                        : result.score != null && result.score >= 70
                        ? "Solid Answer with Polish Areas"
                        : "Developing Answer"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-500">Score</span>
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-full border-2 font-heading text-xl font-bold ${
                        result.score != null && result.score >= 75
                          ? "border-emerald-500 text-emerald-700 bg-emerald-50"
                          : result.score != null && result.score >= 40
                          ? "border-amber-500 text-amber-700 bg-amber-50"
                          : "border-rose-500 text-rose-700 bg-rose-50"
                      }`}
                    >
                      {result.score != null ? Math.round(result.score) : "—"}
                    </div>
                  </div>
                </div>

                {/* Actionable Feedback */}
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs uppercase tracking-wider text-slate-500 font-bold">
                      Coaching Feedback
                    </h3>
                    <button
                      type="button"
                      onClick={() => result.feedback && speakText(result.feedback)}
                      className="text-xs font-semibold text-[#4F46E5] hover:text-indigo-700 inline-flex items-center gap-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen to Feedback</span>
                    </button>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {result.feedback}
                  </p>
                </div>

                {/* Strengths & Weaknesses Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 items-stretch">
                  <div className="h-full rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-4">
                    <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Strengths</span>
                    </h3>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                      {result.strengths && result.strengths.length > 0 ? (
                        result.strengths.map((s, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-600 mt-0.5">•</span>
                            <span>{s}</span>
                          </li>
                        ))
                      ) : (
                        <li className="text-slate-500">Addressed the question.</li>
                      )}
                    </ul>
                  </div>

                  <div className="h-full rounded-xl bg-rose-50/70 border border-rose-200/80 p-4">
                    <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Areas to Improve</span>
                    </h3>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                      {result.weaknesses && result.weaknesses.length > 0 ? (
                        result.weaknesses.map((w, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-rose-500 mt-0.5">•</span>
                            <span>{w}</span>
                          </li>
                        ))
                      ) : (
                        <li className="text-slate-500">Keep practicing concise delivery.</li>
                      )}
                    </ul>
                  </div>
                </div>

                {/* Model Answer Exemplar */}
                {result.model_answer && (
                  <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#4F46E5] flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        Exemplar Answer Strategy (Senior Candidate)
                      </span>
                      <button
                        type="button"
                        onClick={() => result.model_answer && speakText(result.model_answer)}
                        className="text-xs font-semibold text-[#4F46E5] hover:text-indigo-700 inline-flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Listen</span>
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700 italic">
                      &ldquo;{result.model_answer}&rdquo;
                    </p>
                  </div>
                )}

                {/* Pro Tip */}
                {result.follow_up_tip && (
                  <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-3.5 flex items-start gap-2 text-xs text-amber-900">
                    <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p>
                      <strong className="font-semibold">Executive Pro-Tip:</strong> {result.follow_up_tip}
                    </p>
                  </div>
                )}
              </div>

              {/* Navigation Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  onClick={handleTryAgain}
                  disabled={finishing}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-indigo-200 hover:text-[#4F46E5] transition inline-flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Refine &amp; Practice Answer Again</span>
                </button>

                <button
                  onClick={handleNext}
                  disabled={finishing}
                  className="rounded-xl bg-gradient-to-r from-[#4F46E5] to-violet-600 hover:from-indigo-700 hover:to-violet-700 px-6 py-2.5 text-sm font-semibold text-white transition shadow-card inline-flex items-center gap-1.5 disabled:opacity-70"
                >
                  <span>
                    {finishing
                      ? "Completing & Opening Dashboard..."
                      : index + 1 < questions.length
                      ? "Next Question"
                      : "Finish Session & View Dashboard"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </ScrollSection>
      </div>
    </main>
  );
}
