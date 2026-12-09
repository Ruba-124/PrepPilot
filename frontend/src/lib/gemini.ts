import { GoogleGenAI, ThinkingLevel, Type, type Schema } from "@google/genai";
import type {
  AtsScoreBreakdown,
  DeterministicAtsSignals,
  FormattingFeedbackItem,
  ImprovementSuggestionItem,
  PriorityActionItem,
} from "./ats-analyzer";

export interface GeneratedQuestion {
  prompt: string;
  category: "behavioral" | "technical" | "system-design" | "resume-deep-dive" | "role-specific";
  difficulty?: "entry" | "mid" | "senior";
  tailoredFromResume: boolean;
  resumeContextSnippet?: string;
  rubricCriteria?: string[];
}

export interface AnswerEvaluation {
  score: number; // 0-100
  strengths: string[];
  weaknesses: string[];
  feedback: string;
  modelAnswerSnippet?: string;
  followUpTip?: string;
}

const DEFAULT_MODEL = process.env.GEMINI_FAST_MODEL || "gemini-3-flash-preview";
const SECONDARY_FAST_MODEL = "gemini-3.5-flash-lite";
const QUALITY_FALLBACK_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const EMBEDDING_MODEL = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";

const ANSWER_EVAL_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.INTEGER },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
    feedback: { type: Type.STRING },
    modelAnswerSnippet: { type: Type.STRING },
    followUpTip: { type: Type.STRING },
  },
  required: ["score", "strengths", "weaknesses", "feedback"],
};

async function callWithTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new GeminiServiceError(`${label} timed out after ${ms}ms`, 504));
        }, ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function generateFastJsonContent(
  ai: GoogleGenAI,
  params: {
    contents: string;
    systemInstruction: string;
    temperature: number;
    responseSchema?: Schema;
    maxOutputTokens?: number;
    timeoutMs?: number;
  }
) {
  const {
    contents,
    systemInstruction,
    temperature,
    responseSchema,
    maxOutputTokens,
    timeoutMs = 15000,
  } = params;

  const candidates: Array<{ model: string; useMinimalThinking: boolean; timeout: number }> = [
    { model: DEFAULT_MODEL, useMinimalThinking: true, timeout: timeoutMs },
    { model: SECONDARY_FAST_MODEL, useMinimalThinking: false, timeout: timeoutMs },
    { model: QUALITY_FALLBACK_MODEL, useMinimalThinking: true, timeout: Math.max(timeoutMs, 22000) },
  ];

  let lastError: unknown;
  for (const candidate of candidates) {
    try {
      const config: Record<string, any> = {
        systemInstruction,
        responseMimeType: "application/json",
        temperature,
      };
      if (responseSchema) config.responseSchema = responseSchema;
      if (maxOutputTokens) config.maxOutputTokens = maxOutputTokens;
      if (candidate.useMinimalThinking) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.MINIMAL };
      }

      return await callWithTimeout(
        ai.models.generateContent({
          model: candidate.model,
          contents,
          config,
        }),
        candidate.timeout,
        candidate.model
      );
    } catch (err) {
      lastError = err;
      const msg = String((err as any)?.message || err || "");
      const status = (err as any)?.status || (err as any)?.statusCode;
      // Only fall through on transient/unavailable/timeout/404 errors; stop immediately on 402/401
      if (
        status === 402 ||
        status === 401 ||
        /prepayment credits|credits are depleted|api key not valid/i.test(msg)
      ) {
        throw err;
      }
      console.warn(`[GeminiFast] ${candidate.model} failed/timed out (${status || ""}): ${msg.slice(0, 120)}`);
    }
  }
  throw lastError;
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing GEMINI_API_KEY in environment. Please add your GEMINI_API_KEY to backend/.env."
    );
  }
  return new GoogleGenAI({ apiKey });
}

function isRecoverableGeminiError(err: unknown): boolean {
  if (err instanceof GeminiServiceError) {
    return [401, 402, 429, 502, 503, 504].includes(err.statusCode);
  }
  const anyErr = err as any;
  const status = anyErr?.status || anyErr?.statusCode;
  const msg = String(anyErr?.message || err || "");
  return (
    [401, 402, 429, 502, 503, 504].includes(status) ||
    /prepayment credits|credits are depleted|resource_exhausted|rate limit|quota|timed out|402|429|missing gemini_api_key|api key not valid/i.test(
      msg
    )
  );
}

function buildFallbackQuestions(params: {
  role: string;
  domain?: string;
  difficulty?: string;
  resumeChunks?: string[];
  resumeText?: string;
  count?: number;
}): GeneratedQuestion[] {
  const { role, domain, difficulty = "mid", resumeChunks = [], resumeText, count = 5 } = params;
  const combinedResume = [resumeText || "", ...resumeChunks].join("\n").trim();
  const hasResume = combinedResume.length >= 60;

  const normalizedDiff: "entry" | "mid" | "senior" =
    difficulty === "entry" || difficulty === "senior" ? difficulty : "mid";

  const snippetCandidate = combinedResume
    .split(/\r?\n/)
    .map((l) => l.replace(/^\[Section:[^\]]+\]\s*/i, "").trim())
    .find((l) => l.length > 35 && l.length < 180 && !/@|linkedin|github/i.test(l));

  const detectedTechs = [
    "React",
    "Next.js",
    "TypeScript",
    "JavaScript",
    "Node.js",
    "Express",
    "PostgreSQL",
    "SQL",
    "Python",
    "Java",
    "C++",
    "Docker",
    "AWS",
    "Tailwind",
    "Supabase",
    "MongoDB",
    "REST",
  ].filter((t) => new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(combinedResume));

  const techFocus =
    detectedTechs.slice(0, 3).join(", ") || domain || "your core backend and frontend stack";

  const bank: GeneratedQuestion[] = [
    hasResume && snippetCandidate
      ? {
          prompt: `Walk me through this experience from your resume: "${snippetCandidate}". What key architectural or implementation trade-offs did you make using ${techFocus}?`,
          category: "resume-deep-dive",
          difficulty: normalizedDiff,
          tailoredFromResume: true,
          resumeContextSnippet: snippetCandidate,
          rubricCriteria: [
            "Clear explanation of problem context and personal ownership",
            "Specific technical trade-offs and implementation details",
            "Measurable outcome, reliability check, or lessons learned",
          ],
        }
      : {
          prompt: `For a ${role} position, describe the end-to-end architecture of the most technically challenging project you have built and why you chose its core stack.`,
          category: "role-specific",
          difficulty: normalizedDiff,
          tailoredFromResume: false,
          rubricCriteria: [
            "Clear component boundaries and data flow",
            "Justification of technology choices and trade-offs",
            "Real bottleneck or bug encountered and resolved",
          ],
        },
    {
      prompt: `In ${techFocus}, how do you structure API error handling, input validation, and authentication boundaries so invalid or unauthorized requests fail safely?`,
      category: "technical",
      difficulty: normalizedDiff,
      tailoredFromResume: hasResume && detectedTechs.length > 0,
      resumeContextSnippet: hasResume && detectedTechs.length > 0 ? `Detected skills: ${techFocus}` : undefined,
      rubricCriteria: [
        "Server-side validation and schema enforcement",
        "Proper HTTP status codes (400/401/403) and error isolation",
        "Security hygiene around secrets, tokens, or database queries",
      ],
    },
    {
      prompt: `Tell me about a time you diagnosed a tricky bug, performance slowdown, or integration failure under a deadline. How did you isolate the root cause and verify the fix?`,
      category: "behavioral",
      difficulty: normalizedDiff,
      tailoredFromResume: false,
      rubricCriteria: [
        "Structured STAR narrative (Situation, Task, Action, Result)",
        "Systematic debugging / hypothesis-driven isolation",
        "Preventive follow-up (tests, logging, or monitoring added)",
      ],
    },
    {
      prompt: `Suppose a key page or API endpoint in a ${role} application becomes slow under higher traffic. What step-by-step profiling and optimization steps would you take across database queries, caching, and payload size?`,
      category: "technical",
      difficulty: normalizedDiff,
      tailoredFromResume: false,
      rubricCriteria: [
        "Measures latency before optimizing (logs, query plans, network timing)",
        "Identifies indexing, N+1 query fixes, pagination, or caching",
        "Considers consistency and failure trade-offs",
      ],
    },
    {
      prompt: `How do you prioritize clean, maintainable TypeScript/code structure when delivering features quickly on a collaborative team or tight placement project schedule?`,
      category: "behavioral",
      difficulty: normalizedDiff,
      tailoredFromResume: false,
      rubricCriteria: [
        "Clear modular boundaries and reusable helpers",
        "Testing/verification discipline before shipping",
        "Collaboration, code reviews, or clear documentation habits",
      ],
    },
    {
      prompt: `If you had to add automated tests to a critical workflow you built (${techFocus}), what unit and integration edge cases would you test first?`,
      category: "role-specific",
      difficulty: normalizedDiff,
      tailoredFromResume: hasResume,
      rubricCriteria: [
        "Prioritizes high-risk paths (auth, validation, state persistence)",
        "Separates fast unit checks from integration verification",
        "Covers empty, malformed, and unauthorized inputs",
      ],
    },
    {
      prompt: `Describe how you model relational data and enforce access control rules when one user owns private records while admins manage shared catalog items.`,
      category: "technical",
      difficulty: normalizedDiff,
      tailoredFromResume: false,
      rubricCriteria: [
        "Normalized tables with foreign keys and indexes",
        "Ownership scoping on backend queries and/or RLS policies",
        "Clear separation between public and restricted mutations",
      ],
    },
    {
      prompt: `Describe a disagreement or blocker you faced in a project or team setting. How did you communicate trade-offs and reach a practical engineering decision?`,
      category: "behavioral",
      difficulty: normalizedDiff,
      tailoredFromResume: false,
      rubricCriteria: [
        "Objective, respectful communication",
        "Decision grounded in user impact and technical evidence",
        "Constructive outcome and team alignment",
      ],
    },
  ];

  return bank.slice(0, Math.min(Math.max(count, 2), bank.length));
}

function buildFallbackAnswerEvaluation(params: {
  question: string;
  answer: string;
  role: string;
  category?: string;
  rubricCriteria?: string[];
}): AnswerEvaluation {
  const { question, answer, role, category = "technical", rubricCriteria = [] } = params;
  const clean = answer.trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const hasConcreteExample = /\b(built|implemented|designed|optimized|debugged|tested|deployed|migrated|integrated|created|fixed|reduced|improved)\b/i.test(
    clean
  );
  const hasMetrics = /(?:\b\d+(?:\.\d+)?%|\b\d+\s*(?:ms|s|users|requests|rows|queries|x)\b)/i.test(clean);
  const hasTradeoffOrStructure = /\b(because|trade-?off|latency|index|validation|cache|retry|error|auth|schema|edge case|first|then|result)\b/i.test(
    clean
  );

  // Compute rubric keyword overlap
  const rubricMatches = rubricCriteria.filter((crit) => {
    const tokens = crit
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4);
    return tokens.some((tok) => clean.toLowerCase().includes(tok));
  });

  let score = 38;
  if (wordCount >= 20) score += 12;
  if (wordCount >= 45) score += 12;
  if (wordCount >= 80) score += 6;
  if (hasConcreteExample) score += 8;
  if (hasTradeoffOrStructure) score += 8;
  if (hasMetrics) score += 7;
  if (rubricCriteria.length > 0) {
    score += Math.round((rubricMatches.length / rubricCriteria.length) * 9);
  }
  if (wordCount < 12) score = Math.min(score, 35);
  score = Math.min(88, Math.max(22, score));

  const strengths: string[] = [];
  if (wordCount >= 40) strengths.push("Provided a clear multi-sentence explanation with reasonable context.");
  if (hasConcreteExample) strengths.push("Included hands-on engineering actions rather than purely theoretical statements.");
  if (hasTradeoffOrStructure) strengths.push("Referenced implementation reasoning, constraints, or error/edge-case handling.");
  if (hasMetrics) strengths.push("Supported claims with quantifiable performance or scale figures.");
  if (strengths.length === 0) {
    strengths.push("Directly attempted to address the core interview prompt.");
  }

  const weaknesses: string[] = [];
  if (wordCount < 45) {
    weaknesses.push("Response is fairly brief; expand on architecture steps, concrete implementation choices, and your exact role.");
  }
  if (!hasMetrics) {
    weaknesses.push("Missing measurable impact or scale numbers (e.g., latency change, request volume, test coverage, or time saved).");
  }
  if (!hasTradeoffOrStructure) {
    weaknesses.push("Could state engineering trade-offs, failure modes, and why your chosen approach outperformed alternatives.");
  }
  if (rubricCriteria.length > 0 && rubricMatches.length < rubricCriteria.length) {
    const missingCrit = rubricCriteria.find((c) => !rubricMatches.includes(c));
    if (missingCrit) {
      weaknesses.push(`Did not explicitly cover: ${missingCrit}.`);
    }
  }

  return {
    score,
    strengths,
    weaknesses,
    feedback: `Rule-based evaluation (${role} · ${category}): Your answer scored ${score}/100 based on technical depth, clarity, and rubric alignment. (Note: Gemini AI credits are exhausted, so PrepPilot evaluated this response deterministically.) To strengthen it further, walk through a concrete example step-by-step and highlight measurable outcomes.`,
    modelAnswerSnippet: `For "${question.slice(0, 90)}${question.length > 90 ? "..." : ""}", structure your answer cleanly: (1) Context & constraints, (2) Architecture or debugging steps you owned, (3) Trade-offs & validation/security checks, and (4) Concrete outcome.`,
    followUpTip: hasMetrics
      ? "Walk through one failure edge case or bottleneck you prevented."
      : "Use STAR + add one specific number or verification check to make your impact memorable.",
  };
}

/**
 * Generate role-specific and resume-grounded mock interview questions using Gemini.
 */
export async function generateQuestions(params: {
  role: string;
  domain?: string;
  difficulty?: string;
  resumeChunks?: string[];
  resumeText?: string;
  count?: number;
}): Promise<GeneratedQuestion[]> {
  const { role, domain, difficulty = "mid", resumeChunks = [], resumeText, count = 5 } = params;

  let ai: GoogleGenAI;
  try {
    ai = getGeminiClient();
  } catch (err) {
    console.warn("[MockInterview] Gemini client unavailable, using fallback question set:", err);
    return buildFallbackQuestions(params);
  }

  const systemInstruction = `You are a Principal Hiring Manager and Elite Technical Interview Coach at a top technology firm.
Your task is to craft high-yield, realistic mock interview questions.
Rules:
1. Ground the interview in the candidate's actual resume experience whenever resume context is provided.
2. If resume context or chunks are provided, generate questions that directly probe their past projects, architectural decisions, metrics, and technologies.
3. Mix behavioral, deep technical, system-design, and resume-deep-dive questions appropriately for the candidate's target role.
4. Return strictly valid JSON formatted as an array of objects conforming to:
[
  {
    "prompt": "Clear, engaging interview question",
    "category": "technical" | "system-design" | "behavioral" | "resume-deep-dive" | "role-specific",
    "difficulty": "entry" | "mid" | "senior",
    "tailoredFromResume": boolean,
    "resumeContextSnippet": "The exact bullet point, skill, or project from their resume this is based on (or null if general)",
    "rubricCriteria": ["Criterion 1", "Criterion 2", "Criterion 3"]
  }
]
Do NOT wrap output in markdown code blocks or add explanatory conversational text. Output pure JSON only.`;

  const contextBlocks: string[] = [
    `Target Role: ${role}`,
    domain ? `Specialization/Domain: ${domain}` : "",
    `Target Difficulty: ${difficulty}`,
    `Number of questions to generate: ${count}`,
  ].filter(Boolean);

  if (resumeChunks.length > 0) {
    contextBlocks.push(
      `Candidate Resume Context (Retrieved via Pinecone Vector Database Semantic Search):\n${resumeChunks
        .map((c, i) => `[Resume Excerpt ${i + 1}]:\n${c}`)
        .join("\n\n")}`
    );
  } else if (resumeText) {
    contextBlocks.push(`Candidate Resume Summary:\n${resumeText.slice(0, 5000)}`);
  }

  const userPrompt = contextBlocks.join("\n\n");

  try {
    const response = await generateFastJsonContent(ai, {
      contents: userPrompt,
      systemInstruction,
      temperature: 0.6,
      maxOutputTokens: 1600,
      timeoutMs: 14000,
    });

    const rawText = response.text?.trim() || "[]";
    const cleaned = rawText.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
    const parsed = JSON.parse(cleaned) as GeneratedQuestion[];

    return parsed.map((q) => ({
      prompt: q.prompt,
      category: q.category || "role-specific",
      difficulty: q.difficulty || "mid",
      tailoredFromResume: Boolean(q.tailoredFromResume || q.resumeContextSnippet),
      resumeContextSnippet: q.resumeContextSnippet || undefined,
      rubricCriteria: q.rubricCriteria || [],
    }));
  } catch (err) {
    if (isRecoverableGeminiError(err)) {
      console.warn(
        "[MockInterview] Gemini question generation unavailable (credits/quota), returning fallback question set:",
        err instanceof Error ? err.message : err
      );
      return buildFallbackQuestions(params);
    }
    console.error("Gemini question generation error:", err);
    throw new Error(
      `Failed to generate questions with Gemini: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

/**
 * Evaluates candidate's written or spoken answer using Gemini.
 */
export async function evaluateAnswer(params: {
  question: string;
  answer: string;
  role: string;
  category?: string;
  rubricCriteria?: string[];
}): Promise<AnswerEvaluation> {
  const { question, answer, role, category, rubricCriteria = [] } = params;

  let ai: GoogleGenAI;
  try {
    ai = getGeminiClient();
  } catch (err) {
    console.warn("[MockInterview] Gemini client unavailable, using deterministic answer evaluation:", err);
    return buildFallbackAnswerEvaluation(params);
  }

  const systemInstruction = `You are a rigorous Senior Technical Interviewer evaluating a candidate's response in real time.
Score 0-100 honestly (90-100 exceptional with STAR + metrics, 75-89 strong, 60-74 adequate, <60 weak).
Be concise and specific: return 2 short strengths, 2 short weaknesses, a 2-sentence coaching feedback summary, a 2-sentence modelAnswerSnippet, and 1 crisp followUpTip.`;

  const userContent = [
    `Target Role: ${role}`,
    category ? `Category: ${category}` : "",
    rubricCriteria.length > 0 ? `Key Rubric Points: ${rubricCriteria.join(" | ")}` : "",
    `Question: "${question}"`,
    `Candidate Answer: "${answer}"`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await generateFastJsonContent(ai, {
      contents: userContent,
      systemInstruction,
      responseSchema: ANSWER_EVAL_SCHEMA,
      temperature: 0.2,
      maxOutputTokens: 550,
      timeoutMs: 10000,
    });

    const rawText = response.text?.trim() || "{}";
    const cleaned = rawText.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
    const parsed = JSON.parse(cleaned) as AnswerEvaluation;

    return {
      score: Math.min(100, Math.max(0, Math.round(parsed.score || 0))),
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [],
      feedback: parsed.feedback || "Answer recorded.",
      modelAnswerSnippet: parsed.modelAnswerSnippet || undefined,
      followUpTip: parsed.followUpTip || undefined,
    };
  } catch (err) {
    if (isRecoverableGeminiError(err)) {
      console.warn(
        "[MockInterview] Gemini answer evaluation unavailable (credits/quota), using deterministic evaluation:",
        err instanceof Error ? err.message : err
      );
      return buildFallbackAnswerEvaluation(params);
    }
    console.error("Gemini answer evaluation error:", err);
    throw new Error(
      `Failed to evaluate answer with Gemini: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

/**
 * Generate vector embedding for a single text using Gemini embedding model.
 */
export async function generateEmbedding(text: string, dimension: number = 1024): Promise<number[]> {
  const ai = getGeminiClient();
  const res = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: text,
    config: {
      outputDimensionality: dimension,
    },
  });

  const values = res.embeddings?.[0]?.values;
  if (!values || values.length === 0) {
    throw new Error("Failed to generate embedding from Gemini API");
  }
  return values;
}

/**
 * Generate embeddings for multiple text chunks in batch with custom output dimensionality.
 */
export async function generateBatchEmbeddings(texts: string[], dimension: number = 1024): Promise<number[][]> {
  const ai = getGeminiClient();
  const results: number[][] = [];

  // Batch in chunks of 5 to respect rate limits
  const BATCH_SIZE = 5;
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const chunkBatch = texts.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.all(
      chunkBatch.map(async (content) => {
        const res = await ai.models.embedContent({
          model: EMBEDDING_MODEL,
          contents: content,
          config: {
            outputDimensionality: dimension,
          },
        });
        return res.embeddings?.[0]?.values ?? [];
      })
    );
    results.push(...batchResults);
  }

  return results;
}

export class GeminiServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = "GeminiServiceError";
    this.statusCode = statusCode;
  }
}

function mapGeminiApiError(err: unknown, actionLabel: string): never {
  if (err instanceof GeminiServiceError) throw err;

  const anyErr = err as any;
  const msg = String(anyErr?.message || err || "");
  const status = anyErr?.status || anyErr?.statusCode;

  if (
    status === 402 ||
    /prepayment credits|credits are depleted|ai\.studio\/projects|billing#prepay/i.test(msg)
  ) {
    throw new GeminiServiceError(
      "Gemini API prepayment credits are depleted (HTTP 402). Top up credits in Google AI Studio or update GEMINI_API_KEY in .env.local.",
      402
    );
  }

  if (status === 429 || /429|rate limit|too many requests|resource_exhausted|quota/i.test(msg)) {
    throw new GeminiServiceError(
      `Gemini API rate limit or quota reached while trying to ${actionLabel}. Please wait a moment or check your Google AI Studio quota.`,
      429
    );
  }

  if (status === 401 || status === 403 || /api key not valid|permission_denied|unauthenticated/i.test(msg)) {
    throw new GeminiServiceError(
      "Gemini API authentication failed. Please verify GEMINI_API_KEY in .env.local.",
      401
    );
  }

  if (err instanceof SyntaxError) {
    throw new GeminiServiceError(
      `Gemini returned malformed JSON during ${actionLabel}. Please retry.`,
      502
    );
  }

  console.error(`Gemini ${actionLabel} error:`, err);
  throw new GeminiServiceError(
    `Failed to ${actionLabel} with Gemini: ${msg || "Unknown error"}`,
    502
  );
}

export interface GeminiAtsEvaluationOutput {
  ats_score: number;
  score_breakdown: AtsScoreBreakdown;
  strengths: string[];
  weaknesses: string[];
  found_keywords: string[];
  missing_keywords: string[];
  formatting_feedback: FormattingFeedbackItem[];
  improvement_suggestions: ImprovementSuggestionItem[];
  priority_action_plan: PriorityActionItem[];
}

const ATS_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    ats_score: { type: Type.INTEGER },
    score_breakdown: {
      type: Type.OBJECT,
      properties: {
        technical_skills: { type: Type.INTEGER },
        projects_relevance: { type: Type.INTEGER },
        experience_relevance: { type: Type.INTEGER },
        formatting: { type: Type.INTEGER },
        keywords_match: { type: Type.INTEGER },
      },
      required: [
        "technical_skills",
        "projects_relevance",
        "experience_relevance",
        "formatting",
        "keywords_match",
      ],
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    weaknesses: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    found_keywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    missing_keywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    formatting_feedback: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          check: { type: Type.STRING },
          status: { type: Type.STRING, enum: ["pass", "warning", "fail"] },
          detail: { type: Type.STRING },
        },
        required: ["check", "status", "detail"],
      },
    },
    improvement_suggestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          section: { type: Type.STRING, enum: ["Summary", "Skills", "Projects", "Experience"] },
          issue: { type: Type.STRING },
          suggestion: { type: Type.STRING },
          example_rewrite: { type: Type.STRING },
        },
        required: ["section", "issue", "suggestion", "example_rewrite"],
      },
    },
    priority_action_plan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          priority: { type: Type.INTEGER },
          action: { type: Type.STRING },
          impact: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
          reason: { type: Type.STRING },
        },
        required: ["priority", "action", "impact", "reason"],
      },
    },
  },
  required: [
    "ats_score",
    "score_breakdown",
    "strengths",
    "weaknesses",
    "found_keywords",
    "missing_keywords",
    "formatting_feedback",
    "improvement_suggestions",
    "priority_action_plan",
  ],
};

function clampScore(value: unknown, fallback = 50): number {
  const n = typeof value === "number" && !Number.isNaN(value) ? value : fallback;
  return Math.min(100, Math.max(0, Math.round(n)));
}

function dedupeStrings(items: string[], max = 25): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const clean = String(item || "").trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
      if (out.length >= max) break;
    }
  }
  return out;
}

/**
 * Evaluates extracted resume text against a target role / optional job description
 * using deterministic rule signals + structured Google Gemini JSON schema output.
 */
export async function analyzeResumeAtsWithGemini(params: {
  resumeText: string;
  targetRole: string;
  jobDescription?: string;
  ruleSignals: DeterministicAtsSignals;
}): Promise<GeminiAtsEvaluationOutput> {
  const { resumeText, targetRole, jobDescription, ruleSignals } = params;

  let ai: GoogleGenAI;
  try {
    ai = getGeminiClient();
  } catch (err) {
    throw new GeminiServiceError(
      err instanceof Error ? err.message : "Gemini API key is not configured.",
      503
    );
  }

  const systemInstruction = `You are a Principal Technical Recruiter, ATS Parsing Specialist, and Career Coach evaluating engineering resumes.
Evaluate the candidate's resume STRICTLY and HONESTLY for the given target role (and job description, if provided).

Critical Rules:
1. NEVER hallucinate skills, certifications, companies, projects, or metrics that are not present in the resume text.
2. In "example_rewrite", rewrite using ONLY real context from the resume (use placeholders like [X%] or [N users] ONLY if the metric is missing so the candidate knows what to measure).
3. Ground your keyword analysis and formatting feedback in both the resume text and the deterministic rule-based signals provided.
4. "improvement_suggestions" must cover each of the 4 sections ("Summary", "Skills", "Projects", "Experience") with actionable, concrete recommendations.
5. "priority_action_plan" must contain exactly the top 5 highest-impact actions ranked 1 to 5.
6. Be realistic with ATS scoring (0-100): an average unoptimized student resume typically scores 45-68; strong tailored resumes score 75-92.`;

  const promptContent = [
    `TARGET ROLE: ${targetRole}`,
    jobDescription ? `TARGET JOB DESCRIPTION:\n${jobDescription.slice(0, 5000)}` : "TARGET JOB DESCRIPTION: Not provided (evaluate against standard industry expectations for the target role).",
    `DETERMINISTIC RULE-BASED ATS CHECKS:
- Word count: ${ruleSignals.wordCount}
- Detected sections: ${ruleSignals.detectedSections.join(", ") || "None"}
- Missing sections: ${ruleSignals.missingSections.join(", ") || "None"}
- Contact signals: Email=${ruleSignals.contactInfo.hasEmail}, Phone=${ruleSignals.contactInfo.hasPhone}, LinkedIn=${ruleSignals.contactInfo.hasLinkedIn}, GitHub/Portfolio=${ruleSignals.contactInfo.hasGitHubOrPortfolio}
- Bullet lines detected: ${ruleSignals.bulletCount}
- Quantified metrics detected: ${ruleSignals.metricsCount}
- Strong action verbs used: ${ruleSignals.actionVerbCount}
- Deterministic Formatting Score: ${ruleSignals.formattingScore}/100
- Role Keywords Found (${ruleSignals.keywordMatchPercent}% match): ${ruleSignals.foundKeywords.join(", ") || "None"}
- Role Keywords Missing: ${ruleSignals.missingKeywords.join(", ") || "None"}`,
    `CANDIDATE RESUME TEXT:\n${resumeText.slice(0, 14000)}`,
  ].join("\n\n");

  try {
    const response = await generateFastJsonContent(ai, {
      contents: promptContent,
      systemInstruction,
      responseSchema: ATS_RESPONSE_SCHEMA,
      temperature: 0.2,
      timeoutMs: 18000,
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new GeminiServiceError("Gemini returned an empty evaluation response.", 502);
    }

    const cleaned = rawText.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
    const parsed = JSON.parse(cleaned) as GeminiAtsEvaluationOutput;

    const breakdown: AtsScoreBreakdown = {
      technical_skills: clampScore(parsed.score_breakdown?.technical_skills, 55),
      projects_relevance: clampScore(parsed.score_breakdown?.projects_relevance, 55),
      experience_relevance: clampScore(parsed.score_breakdown?.experience_relevance, 50),
      // Blend Gemini formatting view with deterministic formatting score
      formatting: clampScore(
        Math.round(
          clampScore(parsed.score_breakdown?.formatting, ruleSignals.formattingScore) * 0.4 +
            ruleSignals.formattingScore * 0.6
        ),
        ruleSignals.formattingScore
      ),
      // Blend Gemini keyword match with deterministic role/JD keyword ratio
      keywords_match: clampScore(
        Math.round(
          clampScore(parsed.score_breakdown?.keywords_match, ruleSignals.keywordMatchPercent) * 0.6 +
            ruleSignals.keywordMatchPercent * 0.4
        ),
        ruleSignals.keywordMatchPercent
      ),
    };

    const weightedOverall = Math.round(
      breakdown.technical_skills * 0.25 +
        breakdown.keywords_match * 0.25 +
        breakdown.projects_relevance * 0.2 +
        breakdown.experience_relevance * 0.15 +
        breakdown.formatting * 0.15
    );

    const ats_score = clampScore(
      Math.round(clampScore(parsed.ats_score, weightedOverall) * 0.55 + weightedOverall * 0.45),
      weightedOverall
    );

    // Combine deterministic formatting checks with any extra unique checks from Gemini
    const seenChecks = new Set(ruleSignals.formattingFeedback.map((f) => f.check.toLowerCase()));
    const extraFormatting = (Array.isArray(parsed.formatting_feedback) ? parsed.formatting_feedback : [])
      .filter((f) => f?.check && !seenChecks.has(f.check.toLowerCase()))
      .slice(0, 4)
      .map((f) => ({
        check: String(f.check),
        status: (["pass", "warning", "fail"].includes(f.status) ? f.status : "warning") as
          | "pass"
          | "warning"
          | "fail",
        detail: String(f.detail || ""),
      }));

    const validSections = new Set(["Summary", "Skills", "Projects", "Experience"]);
    const improvement_suggestions: ImprovementSuggestionItem[] = (
      Array.isArray(parsed.improvement_suggestions) ? parsed.improvement_suggestions : []
    )
      .filter((s) => s && s.issue && s.suggestion)
      .map((s) => ({
        section: (validSections.has(s.section) ? s.section : "Experience") as
          | "Summary"
          | "Skills"
          | "Projects"
          | "Experience",
        issue: String(s.issue),
        suggestion: String(s.suggestion),
        example_rewrite: s.example_rewrite ? String(s.example_rewrite) : undefined,
      }));

    const priority_action_plan: PriorityActionItem[] = (
      Array.isArray(parsed.priority_action_plan) ? parsed.priority_action_plan : []
    )
      .slice(0, 5)
      .map((item, idx) => ({
        priority: typeof item.priority === "number" ? item.priority : idx + 1,
        action: String(item.action || ""),
        impact: (["High", "Medium", "Low"].includes(item.impact) ? item.impact : "High") as
          | "High"
          | "Medium"
          | "Low",
        reason: String(item.reason || ""),
      }))
      .filter((i) => i.action);

    return {
      ats_score,
      score_breakdown: breakdown,
      strengths: dedupeStrings(Array.isArray(parsed.strengths) ? parsed.strengths : [], 8),
      weaknesses: dedupeStrings(Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [], 8),
      found_keywords: dedupeStrings(
        [...ruleSignals.foundKeywords, ...(Array.isArray(parsed.found_keywords) ? parsed.found_keywords : [])],
        20
      ),
      missing_keywords: dedupeStrings(
        [...ruleSignals.missingKeywords, ...(Array.isArray(parsed.missing_keywords) ? parsed.missing_keywords : [])],
        20
      ),
      formatting_feedback: [...ruleSignals.formattingFeedback, ...extraFormatting],
      improvement_suggestions,
      priority_action_plan,
    };
  } catch (err: any) {
    mapGeminiApiError(err, "analyze resume");
  }
}

export type ResumeSectionType = "summary" | "project_bullets" | "experience_bullets" | "skills";

export interface SectionRewriteVariation {
  label: string;
  rewritten_text: string;
  metric_tip: string;
}

export interface GeminiSectionRewriteOutput {
  variations: SectionRewriteVariation[];
  explanation: string;
}

const SECTION_REWRITE_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    variations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          rewritten_text: { type: Type.STRING },
          metric_tip: { type: Type.STRING },
        },
        required: ["label", "rewritten_text", "metric_tip"],
      },
    },
    explanation: { type: Type.STRING },
  },
  required: ["variations", "explanation"],
};

const SECTION_LABELS: Record<ResumeSectionType, string> = {
  summary: "Professional Summary",
  project_bullets: "Project Description / Bullet Points",
  experience_bullets: "Experience / Internship Bullet Points",
  skills: "Technical Skills Section",
};

/**
 * Rewrites a specific resume section using Google Gemini without fabricating
 * companies, metrics, or unmentioned technologies.
 */
export async function rewriteResumeSectionWithGemini(params: {
  sectionType: ResumeSectionType;
  originalText: string;
  targetRole: string;
  jobDescription?: string;
  analysisContext?: {
    missingKeywords?: string[];
    weaknesses?: string[];
  };
}): Promise<GeminiSectionRewriteOutput> {
  const { sectionType, originalText, targetRole, jobDescription, analysisContext } = params;

  let ai: GoogleGenAI;
  try {
    ai = getGeminiClient();
  } catch (err) {
    throw new GeminiServiceError(
      err instanceof Error ? err.message : "Gemini API key is not configured.",
      503
    );
  }

  const sectionLabel = SECTION_LABELS[sectionType];

  const systemInstruction = `You are an Expert Technical Resume Coach and ATS Optimization Editor.
Rewrite the student's ${sectionLabel} so it aligns strongly with the target role: "${targetRole}".

CRITICAL HONESTY & QUALITY RULES (MUST OBEY):
1. NEVER invent fake companies, fake job titles, fake degrees, fake metrics, or technologies/tools that the student did not mention in the provided text.
2. When quantitative impact/metrics are missing from the student's draft, insert clean placeholders such as [X%], [N ms], [N users], or [N hours/week] in the rewritten text, and provide a short practical tip in "metric_tip" explaining what number the student should verify and fill in.
3. If the student already supplied real metrics in their draft, preserve those exact numbers faithfully and note how they strengthen ATS/recruiter scannability.
4. Use strong action verbs, clear technical architecture/implementation phrasing, and natural ATS-friendly wording appropriate for ${sectionLabel}.
5. Return EXACTLY 2 distinct variations inside "variations":
   - Variation 1 label: "Concise & Impactful" (tight, punchy phrasing optimized for fast recruiter & ATS scanning)
   - Variation 2 label: "Technical & Detailed" (highlights architecture, implementation flow, and engineering depth)
6. Keep "explanation" brief (2-3 clear sentences explaining what phrasing, structure, and ATS alignment improvements were made).`;

  const missingKwText =
    analysisContext?.missingKeywords && analysisContext.missingKeywords.length > 0
      ? `MISSING KEYWORDS FROM ATS REPORT (weave in ONLY if genuinely supported by the student's text; otherwise do NOT force fake skills): ${analysisContext.missingKeywords.slice(0, 12).join(", ")}`
      : "";

  const weaknessesText =
    analysisContext?.weaknesses && analysisContext.weaknesses.length > 0
      ? `IDENTIFIED GAPS FROM REPORT:\n- ${analysisContext.weaknesses.slice(0, 4).join("\n- ")}`
      : "";

  const promptContent = [
    `SECTION TYPE: ${sectionLabel} (${sectionType})`,
    `TARGET ROLE: ${targetRole}`,
    jobDescription
      ? `TARGET JOB DESCRIPTION:\n${jobDescription.slice(0, 4000)}`
      : "TARGET JOB DESCRIPTION: Not provided (optimize for standard industry expectations of the target role).",
    missingKwText,
    weaknessesText,
    `ORIGINAL STUDENT RESUME TEXT TO IMPROVE:\n${originalText.slice(0, 6000)}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    const response = await generateFastJsonContent(ai, {
      contents: promptContent,
      systemInstruction,
      responseSchema: SECTION_REWRITE_RESPONSE_SCHEMA,
      temperature: 0.35,
      timeoutMs: 14000,
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new GeminiServiceError("Gemini returned an empty rewrite response.", 502);
    }

    const cleaned = rawText.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
    const parsed = JSON.parse(cleaned) as GeminiSectionRewriteOutput;

    const rawVariations = Array.isArray(parsed.variations) ? parsed.variations : [];
    const normalizedVariations: SectionRewriteVariation[] = rawVariations
      .filter((v) => v && typeof v.rewritten_text === "string" && v.rewritten_text.trim().length > 0)
      .slice(0, 2)
      .map((v, idx) => ({
        label:
          String(v.label || "").trim() ||
          (idx === 0 ? "Concise & Impactful" : "Technical & Detailed"),
        rewritten_text: String(v.rewritten_text).trim(),
        metric_tip:
          String(v.metric_tip || "").trim() ||
          "Review any [bracketed placeholders] and replace them with your real verified project/internship numbers.",
      }));

    if (normalizedVariations.length === 0) {
      throw new GeminiServiceError(
        "Gemini could not generate valid section variations. Please try again.",
        502
      );
    }

    // Guarantee stable labels if Gemini drifted slightly on labels while preserving order
    if (normalizedVariations[0] && !normalizedVariations[0].label) {
      normalizedVariations[0].label = "Concise & Impactful";
    }
    if (normalizedVariations[1] && !normalizedVariations[1].label) {
      normalizedVariations[1].label = "Technical & Detailed";
    }

    const explanation =
      typeof parsed.explanation === "string" && parsed.explanation.trim().length > 0
        ? parsed.explanation.trim()
        : `Rewrote your ${sectionLabel.toLowerCase()} with stronger action verbs, clearer technical structure, and ATS-friendly phrasing tailored to ${targetRole} without inventing skills or metrics.`;

    return {
      variations: normalizedVariations,
      explanation,
    };
  } catch (err: any) {
    mapGeminiApiError(err, "rewrite resume section");
  }
}
