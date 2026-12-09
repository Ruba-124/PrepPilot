import { chunkResumeText } from "./pinecone";

export interface AtsScoreBreakdown {
  technical_skills: number;
  projects_relevance: number;
  experience_relevance: number;
  formatting: number;
  keywords_match: number;
}

export interface FormattingFeedbackItem {
  check: string;
  status: "pass" | "warning" | "fail";
  detail: string;
}

export interface ImprovementSuggestionItem {
  section: "Summary" | "Skills" | "Projects" | "Experience";
  issue: string;
  suggestion: string;
  example_rewrite?: string;
}

export interface PriorityActionItem {
  priority: number;
  action: string;
  impact: "High" | "Medium" | "Low";
  reason: string;
}

export interface DeterministicAtsSignals {
  wordCount: number;
  charCount: number;
  bulletCount: number;
  metricsCount: number;
  actionVerbCount: number;
  detectedSections: string[];
  missingSections: string[];
  contactInfo: {
    hasEmail: boolean;
    hasPhone: boolean;
    hasLinkedIn: boolean;
    hasGitHubOrPortfolio: boolean;
  };
  foundKeywords: string[];
  missingKeywords: string[];
  keywordMatchPercent: number;
  formattingScore: number;
  formattingFeedback: FormattingFeedbackItem[];
}

export interface ResumeAnalysisRecord {
  id: string;
  user_id: string;
  file_name: string;
  resume_text: string;
  target_role: string;
  job_description: string | null;
  ats_score: number;
  score_breakdown: AtsScoreBreakdown;
  strengths: string[];
  weaknesses: string[];
  missing_keywords: {
    found_keywords: string[];
    missing_keywords: string[];
  };
  formatting_feedback: FormattingFeedbackItem[];
  improvement_suggestions: ImprovementSuggestionItem[];
  priority_action_plan: PriorityActionItem[];
  created_at: string;
}

interface KeywordSpec {
  label: string;
  patterns: RegExp[];
}

const kw = (label: string, ...aliases: string[]): KeywordSpec => ({
  label,
  patterns: [label, ...aliases].map((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
  }),
});

const ROLE_KEYWORD_BANKS: Record<string, KeywordSpec[]> = {
  "frontend developer": [
    kw("React", "React.js", "ReactJS"),
    kw("TypeScript", "TS"),
    kw("JavaScript", "ES6", "JS"),
    kw("Next.js", "NextJS"),
    kw("HTML5", "HTML"),
    kw("CSS3", "CSS"),
    kw("Tailwind CSS", "Tailwind"),
    kw("Redux", "Zustand", "State Management"),
    kw("REST API", "RESTful", "GraphQL"),
    kw("Responsive Design"),
    kw("Git", "GitHub"),
    kw("Unit Testing", "Jest", "Vitest", "Testing Library", "Cypress", "Playwright"),
    kw("Web Performance", "Core Web Vitals", "Accessibility", "WCAG", "SEO"),
  ],
  "backend developer": [
    kw("Node.js", "NodeJS"),
    kw("Express.js", "Express", "NestJS", "FastAPI", "Spring Boot", "Django"),
    kw("PostgreSQL", "Postgres", "MySQL", "SQL"),
    kw("MongoDB", "NoSQL"),
    kw("REST API", "RESTful API", "gRPC", "GraphQL"),
    kw("Authentication", "JWT", "OAuth2", "RBAC"),
    kw("Redis", "Caching"),
    kw("Docker", "Containers"),
    kw("Microservices", "Message Queue", "Kafka", "RabbitMQ"),
    kw("TypeScript", "Python", "Java", "Go"),
    kw("System Design", "Scalability"),
    kw("Git", "CI/CD"),
    kw("Testing", "Jest", "PyTest", "Integration Tests"),
  ],
  "full stack developer": [
    kw("React", "React.js", "Next.js"),
    kw("TypeScript", "JavaScript"),
    kw("Node.js", "Express.js", "Express"),
    kw("PostgreSQL", "MySQL", "SQL", "MongoDB"),
    kw("REST API", "GraphQL"),
    kw("HTML", "CSS", "Tailwind CSS"),
    kw("Authentication", "JWT", "OAuth"),
    kw("Docker", "CI/CD", "AWS", "Vercel"),
    kw("Git", "GitHub"),
    kw("State Management", "Redux", "Zustand"),
    kw("Testing", "Jest", "Playwright"),
    kw("System Design", "Deployment"),
  ],
  "software engineer": [
    kw("Data Structures", "DSA"),
    kw("Algorithms"),
    kw("OOP", "Object-Oriented Programming"),
    kw("C++", "Java", "Python", "TypeScript"),
    kw("SQL", "PostgreSQL", "MySQL", "DBMS"),
    kw("Operating Systems", "Concurrency", "Multithreading"),
    kw("Computer Networks", "HTTP", "TCP/IP"),
    kw("REST API", "Microservices"),
    kw("System Design"),
    kw("Git", "GitHub"),
    kw("Unit Testing", "Debugging"),
    kw("Docker", "Cloud", "AWS"),
  ],
  "data analyst": [
    kw("SQL", "PostgreSQL", "MySQL"),
    kw("Python", "R"),
    kw("Excel", "Spreadsheets", "Pivot Tables"),
    kw("Pandas", "NumPy"),
    kw("Power BI", "Tableau", "Looker", "Data Visualization"),
    kw("Matplotlib", "Seaborn"),
    kw("Statistics", "Hypothesis Testing", "A/B Testing"),
    kw("Data Cleaning", "ETL", "Data Wrangling"),
    kw("KPI", "Reporting", "Dashboards"),
    kw("Business Intelligence", "Insights"),
  ],
  "ai/ml engineer": [
    kw("Python"),
    kw("PyTorch", "TensorFlow", "Keras"),
    kw("Scikit-Learn", "Machine Learning"),
    kw("Deep Learning", "Neural Networks", "CNN", "Transformers"),
    kw("NumPy", "Pandas"),
    kw("NLP", "LLM", "Generative AI", "RAG"),
    kw("Vector Database", "Pinecone", "FAISS", "Embeddings"),
    kw("FastAPI", "Flask", "Model Deployment"),
    kw("Docker", "MLOps"),
    kw("Cross-Validation", "ROC-AUC", "Precision", "Recall"),
    kw("Feature Engineering", "Data Preprocessing"),
    kw("Git", "SQL"),
  ],
};

// Technical vocabulary scanned when extracting keywords from a custom pasted job description
const JD_TECH_VOCAB: KeywordSpec[] = [
  ...new Map(
    Object.values(ROLE_KEYWORD_BANKS)
      .flat()
      .map((spec) => [spec.label.toLowerCase(), spec])
  ).values(),
  kw("Kubernetes", "K8s"),
  kw("Terraform"),
  kw("AWS", "Amazon Web Services"),
  kw("GCP", "Google Cloud"),
  kw("Azure"),
  kw("Linux"),
  kw("CI/CD", "GitHub Actions", "Jenkins"),
  kw("Agile", "Scrum"),
  kw("Prisma", "ORM"),
  kw("Supabase"),
  kw("Firebase"),
  kw("Redis"),
  kw("Elasticsearch"),
  kw("Spark", "PySpark"),
  kw("Airflow"),
  kw("Snowflake"),
  kw("BigQuery"),
];

const STRONG_ACTION_VERBS = [
  "architected",
  "automated",
  "built",
  "created",
  "decreased",
  "delivered",
  "deployed",
  "designed",
  "developed",
  "engineered",
  "enhanced",
  "established",
  "executed",
  "implemented",
  "improved",
  "increased",
  "integrated",
  "launched",
  "led",
  "migrated",
  "optimized",
  "orchestrated",
  "reduced",
  "refactored",
  "scaled",
  "spearheaded",
  "streamlined",
  "tested",
];

function resolveRoleKeywordSpecs(targetRole: string, jobDescription?: string): KeywordSpec[] {
  const normalizedRole = targetRole.toLowerCase().trim();

  let roleSpecs: KeywordSpec[] = ROLE_KEYWORD_BANKS["software engineer"];
  for (const [key, specs] of Object.entries(ROLE_KEYWORD_BANKS)) {
    if (
      normalizedRole === key ||
      normalizedRole.includes(key.split(" ")[0]) ||
      (key === "ai/ml engineer" && /(ai|ml|machine learning|deep learning|llm)/i.test(normalizedRole)) ||
      (key === "full stack developer" && /(full[\s-]?stack)/i.test(normalizedRole)) ||
      (key === "data analyst" && /(data analyst|business analyst|analytics)/i.test(normalizedRole))
    ) {
      roleSpecs = specs;
      break;
    }
  }

  if (!jobDescription || jobDescription.trim().length < 20) {
    return roleSpecs;
  }

  // Extract keywords actually mentioned in the custom JD
  const jdMatchedSpecs = JD_TECH_VOCAB.filter((spec) =>
    spec.patterns.some((rx) => rx.test(jobDescription))
  );

  // Merge JD keywords + top role keywords (deduplicated)
  const merged = new Map<string, KeywordSpec>();
  for (const s of jdMatchedSpecs) merged.set(s.label.toLowerCase(), s);
  for (const s of roleSpecs) {
    if (!merged.has(s.label.toLowerCase()) && merged.size < 18) {
      merged.set(s.label.toLowerCase(), s);
    }
  }
  return Array.from(merged.values());
}

/**
 * Performs deterministic rule-based ATS auditing on extracted resume text.
 * Reuses section detection from chunkResumeText in pinecone.ts.
 */
export function runDeterministicAtsChecks(params: {
  resumeText: string;
  targetRole: string;
  jobDescription?: string;
}): DeterministicAtsSignals {
  const { resumeText, targetRole, jobDescription } = params;
  const words = resumeText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const charCount = resumeText.length;

  // 1. Standard section detection using existing chunkResumeText + supplemental regexes
  const chunks = chunkResumeText(resumeText);
  const chunkSections = new Set(chunks.map((c) => c.section.toLowerCase()));

  const detectedSections: string[] = [];
  const sectionChecks: Array<{ label: string; found: boolean }> = [
    {
      label: "Summary",
      found: /\b(summary|objective|profile|about me)\b/i.test(resumeText),
    },
    {
      label: "Education",
      found:
        chunkSections.has("education") ||
        /\b(education|university|college|b\.?tech|b\.?e\.?|bachelor|master|gpa|cgpa)\b/i.test(resumeText),
    },
    {
      label: "Skills",
      found:
        chunkSections.has("skills") ||
        /\b(technical skills|skills|technologies|core competencies|tech stack)\b/i.test(resumeText),
    },
    {
      label: "Projects",
      found: chunkSections.has("projects") || /\b(projects|academic projects|personal projects)\b/i.test(resumeText),
    },
    {
      label: "Experience",
      found:
        chunkSections.has("experience") ||
        /\b(experience|internship|internships|employment|work history)\b/i.test(resumeText),
    },
  ];

  const missingSections: string[] = [];
  for (const s of sectionChecks) {
    if (s.found) detectedSections.push(s.label);
    else missingSections.push(s.label);
  }

  // 2. Contact & developer links
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(resumeText);
  const hasPhone = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3}[\s.-]?\d{4}/.test(resumeText);
  const hasLinkedIn = /linkedin\.com\/in\/|linkedin/i.test(resumeText);
  const hasGitHubOrPortfolio = /github\.com\/|github|portfolio|gitlab|vercel\.app|netlify\.app/i.test(resumeText);

  // 3. Bullet points, metrics, and action verbs
  const lines = resumeText.split("\n");
  const bulletCount = lines.filter((l) => /^\s*(?:[-*•▪◦●]|\d+\.)\s+/.test(l)).length;

  const metricMatches = resumeText.match(
    /(?:\b\d+(?:\.\d+)?%|\b\d+(?:\.\d+)?x\b|\$\s?\d+(?:,\d{3})*(?:\.\d+)?[kKmMbB]?|\b\d+(?:,\d{3})*\+?\s*(?:users|students|requests|req\/s|ms|seconds|minutes|hours|days|projects|endpoints|apis|clients|queries|rows)\b)/gi
  );
  const metricsCount = metricMatches ? metricMatches.length : 0;

  let actionVerbCount = 0;
  for (const verb of STRONG_ACTION_VERBS) {
    if (new RegExp(`\\b${verb}\\b`, "i").test(resumeText)) {
      actionVerbCount++;
    }
  }

  // 4. Role / JD keyword matching
  const keywordSpecs = resolveRoleKeywordSpecs(targetRole, jobDescription);
  const foundKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const spec of keywordSpecs) {
    const matched = spec.patterns.some((rx) => rx.test(resumeText));
    if (matched) foundKeywords.push(spec.label);
    else missingKeywords.push(spec.label);
  }

  const keywordMatchPercent =
    keywordSpecs.length > 0 ? Math.round((foundKeywords.length / keywordSpecs.length) * 100) : 0;

  // 5. Formatting feedback & deterministic formatting score (0–100)
  const formattingFeedback: FormattingFeedbackItem[] = [];
  let formattingScore = 100;

  if (hasEmail && hasPhone) {
    formattingFeedback.push({
      check: "Contact Information",
      status: "pass",
      detail: "Email and phone number detected clearly in plain text.",
    });
  } else {
    formattingScore -= 12;
    formattingFeedback.push({
      check: "Contact Information",
      status: hasEmail || hasPhone ? "warning" : "fail",
      detail: `Missing ${!hasEmail ? "email address" : ""}${!hasEmail && !hasPhone ? " and " : ""}${!hasPhone ? "phone number" : ""}. Add both at the top in selectable text.`,
    });
  }

  if (hasLinkedIn || hasGitHubOrPortfolio) {
    formattingFeedback.push({
      check: "Developer Links",
      status: hasLinkedIn && hasGitHubOrPortfolio ? "pass" : "warning",
      detail:
        hasLinkedIn && hasGitHubOrPortfolio
          ? "LinkedIn and GitHub/portfolio links found."
          : `Found ${hasLinkedIn ? "LinkedIn" : "GitHub/portfolio"}; adding ${!hasLinkedIn ? "LinkedIn" : "GitHub/portfolio"} strengthens technical credibility.`,
    });
    if (!(hasLinkedIn && hasGitHubOrPortfolio)) formattingScore -= 4;
  } else {
    formattingScore -= 10;
    formattingFeedback.push({
      check: "Developer Links",
      status: "warning",
      detail: "No GitHub or LinkedIn URL detected. Engineering recruiters expect clickable links to live code and profiles.",
    });
  }

  const coreRequiredMissing = missingSections.filter((s) => s !== "Summary");
  if (coreRequiredMissing.length === 0) {
    formattingFeedback.push({
      check: "Standard ATS Sections",
      status: "pass",
      detail: `Detected core sections: ${detectedSections.join(", ")}.`,
    });
  } else {
    formattingScore -= Math.min(24, coreRequiredMissing.length * 8);
    formattingFeedback.push({
      check: "Standard ATS Sections",
      status: coreRequiredMissing.length >= 2 ? "fail" : "warning",
      detail: `Missing standard section heading(s): ${coreRequiredMissing.join(", ")}. Use conventional headings so ATS parsers categorize entries correctly.`,
    });
  }

  if (wordCount >= 250 && wordCount <= 950) {
    formattingFeedback.push({
      check: "Resume Length",
      status: "pass",
      detail: `${wordCount} words — concise and well-sized for an ATS-friendly 1–2 page engineering resume.`,
    });
  } else if (wordCount < 250) {
    formattingScore -= 15;
    formattingFeedback.push({
      check: "Resume Length",
      status: "warning",
      detail: `Only ${wordCount} words detected. Expand project descriptions, tech stacks, and measurable impact to 350–650 words.`,
    });
  } else {
    formattingScore -= 8;
    formattingFeedback.push({
      check: "Resume Length",
      status: "warning",
      detail: `${wordCount} words detected. For student/early-career roles, trim older or repetitive details to stay crisp (under ~750 words).`,
    });
  }

  if (bulletCount >= 5) {
    formattingFeedback.push({
      check: "Scannable Bullet Points",
      status: "pass",
      detail: `${bulletCount} structured bullet lines detected for fast recruiter scanning.`,
    });
  } else {
    formattingScore -= 10;
    formattingFeedback.push({
      check: "Scannable Bullet Points",
      status: "warning",
      detail: "Few bullet points detected. Replace dense paragraphs with 1–2 line action-oriented bullets.",
    });
  }

  if (metricsCount >= 3) {
    formattingFeedback.push({
      check: "Quantified Impact",
      status: "pass",
      detail: `Found ${metricsCount} quantifiable metric(s) (percentages, scale, or latency numbers).`,
    });
  } else {
    formattingScore -= 12;
    formattingFeedback.push({
      check: "Quantified Impact",
      status: metricsCount > 0 ? "warning" : "fail",
      detail:
        metricsCount > 0
          ? `Only ${metricsCount} quantified metric found. Aim for 3+ measurable outcomes (e.g., latency reduced by 35%, 500+ active users).`
          : "No measurable numbers or impact metrics detected. Quantify performance, scale, or accuracy in your projects and internships.",
    });
  }

  formattingScore = Math.max(20, Math.min(100, formattingScore));

  return {
    wordCount,
    charCount,
    bulletCount,
    metricsCount,
    actionVerbCount,
    detectedSections,
    missingSections,
    contactInfo: {
      hasEmail,
      hasPhone,
      hasLinkedIn,
      hasGitHubOrPortfolio,
    },
    foundKeywords,
    missingKeywords,
    keywordMatchPercent,
    formattingScore,
    formattingFeedback,
  };
}

/**
 * Deterministic fallback ATS evaluator computed strictly from verified rule signals
 * when external Gemini AI credits/quota are unavailable.
 */
export function buildDeterministicAtsEvaluation(params: {
  targetRole: string;
  jobDescription?: string;
  ruleSignals: DeterministicAtsSignals;
}): {
  ats_score: number;
  score_breakdown: AtsScoreBreakdown;
  strengths: string[];
  weaknesses: string[];
  found_keywords: string[];
  missing_keywords: string[];
  formatting_feedback: FormattingFeedbackItem[];
  improvement_suggestions: ImprovementSuggestionItem[];
  priority_action_plan: PriorityActionItem[];
} {
  const { targetRole, jobDescription, ruleSignals } = params;
  const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

  const hasSummary = ruleSignals.detectedSections.includes("Summary");
  const hasSkills = ruleSignals.detectedSections.includes("Skills");
  const hasProjects = ruleSignals.detectedSections.includes("Projects");
  const hasExperience = ruleSignals.detectedSections.includes("Experience");

  const technical_skills = clamp(
    ruleSignals.keywordMatchPercent * 0.72 +
      (hasSkills ? 18 : 6) +
      Math.min(10, ruleSignals.foundKeywords.length * 1.5)
  );
  const projects_relevance = clamp(
    (hasProjects ? 40 : 18) +
      Math.min(25, ruleSignals.bulletCount * 3) +
      Math.min(20, ruleSignals.actionVerbCount * 3) +
      Math.min(15, ruleSignals.metricsCount * 5)
  );
  const experience_relevance = clamp(
    (hasExperience ? 42 : 20) +
      Math.min(28, ruleSignals.actionVerbCount * 4) +
      Math.min(30, ruleSignals.metricsCount * 10)
  );
  const formatting = clamp(ruleSignals.formattingScore);
  const keywords_match = clamp(ruleSignals.keywordMatchPercent);

  const ats_score = clamp(
    technical_skills * 0.25 +
      keywords_match * 0.25 +
      projects_relevance * 0.2 +
      experience_relevance * 0.15 +
      formatting * 0.15
  );

  const strengths: string[] = [];
  if (ruleSignals.foundKeywords.length > 0) {
    strengths.push(
      `Matches ${ruleSignals.foundKeywords.length} relevant ${targetRole} keyword(s): ${ruleSignals.foundKeywords.slice(0, 6).join(", ")}.`
    );
  }
  if (ruleSignals.contactInfo.hasEmail && ruleSignals.contactInfo.hasPhone) {
    strengths.push("Contains ATS-readable email and phone contact details.");
  }
  if (ruleSignals.contactInfo.hasGitHubOrPortfolio || ruleSignals.contactInfo.hasLinkedIn) {
    strengths.push("Includes developer profile/portfolio links for technical verification.");
  }
  if (ruleSignals.actionVerbCount >= 4) {
    strengths.push(
      `Uses ${ruleSignals.actionVerbCount} strong engineering action verbs across resume entries.`
    );
  }
  if (ruleSignals.metricsCount >= 2) {
    strengths.push(
      `Quantifies impact with ${ruleSignals.metricsCount} measurable metric(s).`
    );
  }
  if (ruleSignals.bulletCount >= 5) {
    strengths.push(`Clean scannable layout with ${ruleSignals.bulletCount} structured bullet lines.`);
  }
  if (strengths.length === 0) {
    strengths.push("Resume file parsed cleanly into plain selectable text for ATS screening.");
  }

  const weaknesses: string[] = [];
  if (ruleSignals.missingKeywords.length > 0) {
    weaknesses.push(
      `Missing key ${targetRole}${jobDescription ? " / job description" : ""} terms: ${ruleSignals.missingKeywords.slice(0, 6).join(", ")}.`
    );
  }
  if (ruleSignals.metricsCount < 2) {
    weaknesses.push(
      "Low number of quantified outcomes (metrics like % latency gain, users, or scale are missing or sparse)."
    );
  }
  if (ruleSignals.missingSections.length > 0) {
    weaknesses.push(
      `Standard ATS section(s) not clearly labeled: ${ruleSignals.missingSections.join(", ")}.`
    );
  }
  if (ruleSignals.bulletCount < 5) {
    weaknesses.push(
      "Too few bulleted lines detected; dense paragraphs reduce quick recruiter scannability."
    );
  }
  if (!ruleSignals.contactInfo.hasGitHubOrPortfolio) {
    weaknesses.push("GitHub or live portfolio link was not detected for technical projects.");
  }

  const topMissingSkills = ruleSignals.missingKeywords.slice(0, 5).join(", ");
  const improvement_suggestions: ImprovementSuggestionItem[] = [
    {
      section: "Summary",
      issue: hasSummary
        ? `Verify your summary immediately signals your readiness for ${targetRole}.`
        : "No dedicated Summary / Profile heading detected.",
      suggestion:
        "Add a crisp 2–3 line Professional Summary at the top naming your primary stack, project focus, and target role.",
      example_rewrite: `${targetRole} candidate experienced with ${
        ruleSignals.foundKeywords.slice(0, 4).join(", ") || "full-stack engineering"
      }, focused on building reliable applications and improving system performance by [X%].`,
    },
    {
      section: "Skills",
      issue:
        ruleSignals.missingKeywords.length > 0
          ? `Skills match is ${ruleSignals.keywordMatchPercent}%. Missing terms: ${topMissingSkills}.`
          : "Ensure skills are grouped cleanly by category for ATS parsing.",
      suggestion:
        "Group Technical Skills into clear rows (Languages, Frameworks, Databases, Tools) and add only those missing keywords you genuinely know.",
      example_rewrite: `Languages & Core: ${
        ruleSignals.foundKeywords.slice(0, 4).join(", ") || "[Your Languages]"
      } | Consider adding verified experience in: ${topMissingSkills || "System Design, Testing"}`,
    },
    {
      section: "Projects",
      issue:
        ruleSignals.metricsCount < 2
          ? "Project entries need stronger architecture details and measurable outcomes."
          : "Highlight architecture trade-offs and specific technical ownership per project.",
      suggestion:
        "Format each project with 2–3 bullets: Action Verb + Feature Built + Tech Stack + Measurable Result.",
      example_rewrite: `Engineered a ${targetRole}-aligned application using ${
        ruleSignals.foundKeywords.slice(0, 3).join(", ") || "[Your Tech Stack]"
      }, reducing response latency by [X%] across [N users].`,
    },
    {
      section: "Experience",
      issue: hasExperience
        ? "Ensure internship/work bullets emphasize engineering deliverables over generic duties."
        : "No dedicated Experience / Internship section detected (normal for freshers, or label internships explicitly).",
      suggestion:
        "Start every bullet with strong verbs (Implemented, Optimized, Automated) and pair implementations with real impact numbers.",
      example_rewrite:
        "Implemented RESTful endpoints and automated validation workflows, cutting manual review time by [X hours/week].",
    },
  ];

  const priority_action_plan: PriorityActionItem[] = [];
  if (ruleSignals.missingKeywords.length > 0) {
    priority_action_plan.push({
      priority: 1,
      action: `Incorporate verified missing ${targetRole} keywords`,
      impact: "High",
      reason: `Adding genuine experience with terms like ${ruleSignals.missingKeywords.slice(0, 4).join(", ")} directly raises ATS keyword match (${ruleSignals.keywordMatchPercent}%).`,
    });
  }
  if (ruleSignals.metricsCount < 3) {
    priority_action_plan.push({
      priority: priority_action_plan.length + 1,
      action: "Quantify at least 3 project or internship bullets",
      impact: "High",
      reason: "Resumes with concrete numbers (percentages, users, latency, test coverage) rank much higher with recruiters.",
    });
  }
  if (ruleSignals.missingSections.length > 0) {
    priority_action_plan.push({
      priority: priority_action_plan.length + 1,
      action: `Add standard headings: ${ruleSignals.missingSections.join(", ")}`,
      impact: "Medium",
      reason: "ATS parsers rely on conventional section names to categorize skills, projects, and work history.",
    });
  }
  if (!ruleSignals.contactInfo.hasGitHubOrPortfolio || !ruleSignals.contactInfo.hasLinkedIn) {
    priority_action_plan.push({
      priority: priority_action_plan.length + 1,
      action: "Add clickable GitHub and LinkedIn links at top",
      impact: "Medium",
      reason: "Recruiters and hiring managers check live repositories directly when evaluating engineering candidates.",
    });
  }
  priority_action_plan.push({
    priority: priority_action_plan.length + 1,
    action: "Refine weak bullets using the AI Section Improver",
    impact: "Medium",
    reason: "Tightening passive phrasing into action-verb-led bullets improves readability within the 6-second scan window.",
  });

  return {
    ats_score,
    score_breakdown: {
      technical_skills,
      projects_relevance,
      experience_relevance,
      formatting,
      keywords_match,
    },
    strengths,
    weaknesses,
    found_keywords: ruleSignals.foundKeywords,
    missing_keywords: ruleSignals.missingKeywords,
    formatting_feedback: ruleSignals.formattingFeedback,
    improvement_suggestions,
    priority_action_plan: priority_action_plan.slice(0, 5),
  };
}

/**
 * Deterministic rule-based section cleanup fallback used when external Gemini quota is exhausted.
 * Strictly preserves student facts and inserts explicit placeholders instead of fabricating metrics.
 */
export function buildDeterministicSectionRewrite(params: {
  sectionType: "summary" | "project_bullets" | "experience_bullets" | "skills";
  originalText: string;
  targetRole: string;
  analysisContext?: {
    missingKeywords?: string[];
  };
}): {
  variations: Array<{ label: string; rewritten_text: string; metric_tip: string }>;
  explanation: string;
} {
  const { sectionType, originalText, targetRole, analysisContext } = params;
  const hasMetric = /\d+(?:\.\d+)?%|\b\d{2,}\b|\b\d+x\b/i.test(originalText);

  const strengthenOpener = (line: string): string =>
    line
      .replace(/^(?:[-*•▪◦●]|\d+\.)\s*/, "")
      .replace(/^responsible for\s+/i, "Spearheaded ")
      .replace(/^worked on\s+/i, "Engineered ")
      .replace(/^helped (?:with|to)\s+/i, "Collaborated to deliver ")
      .replace(/^assisted (?:with|in)\s+/i, "Supported delivery of ")
      .replace(/^worked with\s+/i, "Integrated and maintained ")
      .replace(/^made\s+/i, "Built ")
      .trim();

  const rawLines = originalText
    .split(/\r?\n|(?<=[.!?])\s+/)
    .map((l) => strengthenOpener(l))
    .filter((l) => l.length > 2);

  if (sectionType === "summary") {
    const baseSummary = rawLines.join(" ");
    const concise = `${targetRole}-focused candidate: ${baseSummary}`;
    const detailed = hasMetric
      ? `${baseSummary} Focused on scalable architecture, clean code quality, and end-to-end delivery aligned with ${targetRole} requirements.`
      : `${baseSummary} Proven ability to build maintainable modules, improve system reliability by [X%], and deliver features impacting [N users] for ${targetRole} teams.`;

    return {
      variations: [
        {
          label: "Concise & Impactful (Rule Cleanup)",
          rewritten_text: concise,
          metric_tip: hasMetric
            ? "Your draft already includes numeric detail; verify all figures match your latest project."
            : "Insert your real GPA, internship duration, or key project scale (e.g. [N users] or [X%]) before pasting.",
        },
        {
          label: "Technical & Detailed (Rule Cleanup)",
          rewritten_text: detailed,
          metric_tip:
            "Replace [X%] and [N users] with actual verified outcomes from your top project or internship.",
        },
      ],
      explanation:
        "Tightened passive wording for ATS clarity and aligned framing to your target role without adding unverified companies or skills (Gemini AI was bypassed due to API credit/quota unavailability).",
    };
  }

  if (sectionType === "skills") {
    const tokens = originalText
      .split(/[,;\n|/]+/)
      .map((t) => t.replace(/^[-*•]\s*/, "").trim())
      .filter(Boolean);
    const missingHints = (analysisContext?.missingKeywords || []).slice(0, 5).join(", ");
    const commaClean = tokens.join(" • ");
    const categorized = `Core Stack: ${tokens.join(", ")}${
      missingHints ? `\nVerified Gap Check (add only if known): ${missingHints}` : ""
    }`;

    return {
      variations: [
        {
          label: "Concise & Impactful (Rule Cleanup)",
          rewritten_text: commaClean || originalText,
          metric_tip: "Keep skill names exact (e.g. React, TypeScript, PostgreSQL) so ATS exact-match filters detect them.",
        },
        {
          label: "Technical & Detailed (Rule Cleanup)",
          rewritten_text: categorized,
          metric_tip:
            "Remove any suggested gap skills you haven't worked with yet, or group remaining skills into Languages / Frameworks / Databases.",
        },
      ],
      explanation:
        "Standardized delimiter formatting for clean ATS keyword extraction while preserving every skill from your original list.",
    };
  }

  const conciseBullets = rawLines.map((line) => `• ${line}`).join("\n");
  const impactBullets = rawLines
    .map((line, idx) =>
      !hasMetric && idx === 0
        ? `• ${line.replace(/\.$/, "")}, achieving [X%] improvement across [N users/requests].`
        : `• ${line}`
    )
    .join("\n");

  return {
    variations: [
      {
        label: "Concise & Impactful (Rule Cleanup)",
        rewritten_text: conciseBullets || `• ${originalText}`,
        metric_tip: hasMetric
          ? "Existing metrics preserved—verify action verbs lead each bullet."
          : "Add measurable outcomes like latency reduced by [X%] or [N users] served where applicable.",
      },
      {
        label: "Technical & Detailed (Rule Cleanup)",
        rewritten_text: impactBullets || `• ${originalText}`,
        metric_tip:
          "Fill in [X%] and [N users/requests] using actual benchmarks, test coverage, or dataset size.",
      },
    ],
    explanation:
      "Replaced weak lead-ins ('worked on', 'responsible for') with stronger engineering action verbs, normalized ATS bullet formatting, and added metric placeholders without inventing facts.",
  };
}
