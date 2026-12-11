"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  MessageSquare,
  Lightbulb,
  BookOpen,
} from "lucide-react";
import { getScoreTier } from "./AnalyticsCharts";
import type { InterviewHistoryItem, SessionQuestionDetail } from "./types";

export function SessionDetailDrawer({
  session,
  onClose,
}: {
  session: InterviewHistoryItem | null;
  onClose: () => void;
}) {
  const [questions, setQuestions] = useState<SessionQuestionDetail[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    if (!session) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [session, onClose]);

  useEffect(() => {
    if (!session) {
      setQuestions([]);
      return;
    }

    if (session.questions && session.questions.length > 0) {
      setQuestions(session.questions);
      return;
    }

    let cancelled = false;
    setLoadingDetails(true);
    fetch(`/api/sessions/${session.id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json?.questions) return;
        const mapped: SessionQuestionDetail[] = json.questions.map((q: any) => {
          const ans = Array.isArray(q.answers) && q.answers.length > 0 ? q.answers[0] : null;
          return {
            id: q.id,
            orderIndex: q.order_index ?? 0,
            prompt: q.prompt,
            category: q.category || "technical",
            answer: ans
              ? {
                  id: ans.id,
                  answerText: ans.answer_text || "",
                  score: ans.score != null ? Math.round(Number(ans.score)) : null,
                  strengths: Array.isArray(ans.strengths) ? ans.strengths : [],
                  weaknesses: Array.isArray(ans.weaknesses) ? ans.weaknesses : [],
                  feedback: ans.feedback || "",
                  modelAnswer: ans.model_answer || "",
                  followUpTip: ans.follow_up_tip || "",
                }
              : null,
          };
        });
        setQuestions(mapped);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingDetails(false);
      });

    return () => {
      cancelled = true;
    };
  }, [session]);

  if (!session) return null;

  const overallTier = getScoreTier(session.overallScore);

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Interview feedback for ${session.role}`}
    >
      <div
        className="w-full max-w-xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50/70">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                  session.status === "completed"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }`}
              >
                {session.status}
              </span>
              {session.domain && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] border border-indigo-100">
                  {session.domain}
                </span>
              )}
            </div>
            <h2 className="text-lg font-black text-slate-900 truncate">{session.role}</h2>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">
              {new Date(session.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}{" "}
              · {session.questionsAnswered} answered · {session.highScoreQuestions} scored ≥ 75%
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`w-12 h-12 rounded-full border-2 ${overallTier.ring} font-black text-sm flex items-center justify-center shadow-xs`}
            >
              {session.overallScore != null ? `${session.overallScore}` : "—"}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition"
              aria-label="Close feedback drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Question-by-Question Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8FAFC]">
          {loadingDetails ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-28 rounded-2xl bg-white border border-slate-200" />
              <div className="h-28 rounded-2xl bg-white border border-slate-200" />
            </div>
          ) : questions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
              <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-600">
                No question evaluations found for this session.
              </p>
            </div>
          ) : (
            questions.map((q, idx) => {
              const ans = q.answer;
              const qTier = getScoreTier(ans?.score ?? null);
              return (
                <div
                  key={q.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                          Q{idx + 1}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          {q.category}
                        </span>
                      </div>
                      <h3 className="text-xs font-extrabold text-slate-900 leading-relaxed">
                        {q.prompt}
                      </h3>
                    </div>

                    <div
                      className={`w-10 h-10 rounded-full border-2 ${qTier.ring} font-black text-xs flex items-center justify-center shrink-0`}
                    >
                      {ans?.score != null ? `${ans.score}` : "—"}
                    </div>
                  </div>

                  {!ans ? (
                    <p className="text-[11px] font-semibold text-slate-400 italic bg-slate-50 rounded-xl p-3 border border-slate-100">
                      Not answered yet.
                    </p>
                  ) : (
                    <>
                      {/* Candidate Answer */}
                      <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                          Your Response
                        </p>
                        <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                          {ans.answerText || "—"}
                        </p>
                      </div>

                      {/* AI Feedback */}
                      {ans.feedback && (
                        <div className="rounded-xl bg-indigo-50/50 border border-indigo-100 p-3">
                          <p className="text-[10px] font-black uppercase tracking-wider text-[#4F46E5] flex items-center gap-1 mb-1">
                            <Sparkles className="w-3 h-3" />
                            AI Coaching Feedback
                          </p>
                          <p className="text-xs text-slate-700 leading-relaxed">{ans.feedback}</p>
                        </div>
                      )}

                      {/* Strengths & Weaknesses */}
                      {(ans.strengths.length > 0 || ans.weaknesses.length > 0) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {ans.strengths.length > 0 && (
                            <div className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-2.5 space-y-1">
                              <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Strengths
                              </p>
                              <ul className="space-y-1">
                                {ans.strengths.map((s, i) => (
                                  <li key={i} className="text-[11px] font-medium text-slate-700">
                                    • {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {ans.weaknesses.length > 0 && (
                            <div className="rounded-xl bg-rose-50/60 border border-rose-100 p-2.5 space-y-1">
                              <p className="text-[10px] font-black uppercase tracking-wider text-rose-700 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                Improvements
                              </p>
                              <ul className="space-y-1">
                                {ans.weaknesses.map((w, i) => (
                                  <li key={i} className="text-[11px] font-medium text-slate-700">
                                    • {w}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Model Answer & Follow-up Tip */}
                      {ans.modelAnswer && (
                        <div className="rounded-xl bg-violet-50/40 border border-violet-100 p-3">
                          <p className="text-[10px] font-black uppercase tracking-wider text-violet-700 flex items-center gap-1 mb-1">
                            <BookOpen className="w-3 h-3" />
                            Model Answer Guide
                          </p>
                          <p className="text-[11px] text-slate-700 leading-relaxed">
                            {ans.modelAnswer}
                          </p>
                        </div>
                      )}

                      {ans.followUpTip && (
                        <div className="rounded-xl bg-amber-50/60 border border-amber-100 p-2.5 flex items-start gap-2">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <p className="text-[11px] font-semibold text-amber-900">
                            {ans.followUpTip}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-slate-200 bg-white flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
          >
            Close
          </button>
          <Link
            href={`/interview/${session.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white px-4 py-2 text-xs font-extrabold shadow-xs transition"
          >
            <span>Open Full Interview Room</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
