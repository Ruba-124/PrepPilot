import type { ResumeContextInfo } from "@/components/my-learning/types";

export type ExternalCategory = "Technical" | "System Design" | "Behavioral";

export interface ExternalCourseResource {
  id: string;
  title: string;
  description: string;
  platform: "freeCodeCamp" | "Coursera" | "YouTube" | "MDN" | "Docs" | "GitHub" | "DeepLearning.AI";
  url: string;
  duration: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  category: ExternalCategory;
  skills: string[];
  roles: string[];
  featured?: boolean;
  matchedSkillGap?: string | null;
}

export interface RankedExternalCourse extends ExternalCourseResource {
  isRecommended: boolean;
  matchedGap: string | null;
  matchedRole: boolean;
  relevanceScore: number;
}

export type ExternalTrackingStatus = "none" | "bookmarked" | "started" | "completed";
export type ExternalTrackingMap = Record<string, ExternalTrackingStatus>;

export const EXTERNAL_COURSES_CATALOG: ExternalCourseResource[] = [
  {
    id: "ext-sys-design-primer",
    title: "The System Design Primer: Scalable Architecture & Trade-offs",
    description:
      "Learn load balancing, consistent hashing, database sharding, caching, and CAP theorem trade-offs with visual architecture diagrams.",
    platform: "GitHub",
    url: "https://github.com/donnemartin/system-design-primer",
    duration: "10 hrs",
    difficulty: "Intermediate",
    category: "System Design",
    skills: ["System Design", "Caching", "Redis", "Sharding", "Microservices", "Scalability", "Load Balancing"],
    roles: ["Full-Stack", "Backend", "Systems", "Software Engineer", "Architect"],
  },
  {
    id: "ext-nextjs-learn",
    title: "Next.js App Router & React Server Components Foundations",
    description:
      "Official interactive course covering App Router, streaming SSR, server actions, data caching, and production deployment patterns.",
    platform: "Docs",
    url: "https://nextjs.org/learn",
    duration: "5 hrs",
    difficulty: "Intermediate",
    category: "Technical",
    skills: ["Next.js", "React", "TypeScript", "SSR", "Frontend", "App Router"],
    roles: ["Full-Stack", "Frontend", "Software Engineer"],
  },
  {
    id: "ext-postgres-indexing",
    title: "Use The Index, Luke: SQL Indexing & Query Execution Plans",
    description:
      "Deep guide to B-Tree indexes, composite keys, covering indexes, and eliminating slow sequential scans in PostgreSQL.",
    platform: "Docs",
    url: "https://use-the-index-luke.com/",
    duration: "4 hrs",
    difficulty: "Intermediate",
    category: "Technical",
    skills: ["SQL", "PostgreSQL", "Indexing", "Database", "Query Optimization", "PgBouncer"],
    roles: ["Backend", "Full-Stack", "Data", "Software Engineer"],
  },
  {
    id: "ext-fcc-backend-apis",
    title: "Back End Development and APIs Certification (Node.js & Express)",
    description:
      "Hands-on project track building RESTful microservices, middleware validation, authentication boundaries, and database persistence.",
    platform: "freeCodeCamp",
    url: "https://www.freecodecamp.org/learn/back-end-development-and-apis/",
    duration: "14 hrs",
    difficulty: "Beginner",
    category: "Technical",
    skills: ["Node.js", "Express", "REST API", "API", "Backend", "MongoDB", "JavaScript"],
    roles: ["Backend", "Full-Stack", "Software Engineer"],
  },
  {
    id: "ext-coursera-behavioral-star",
    title: "Acing Behavioral Interviews with the STAR Framework",
    description:
      "Structure high-impact stories around ownership, conflict resolution, ambiguity, and measurable engineering outcomes.",
    platform: "Coursera",
    url: "https://www.coursera.org/learn/interviewing-and-resume-writing",
    duration: "3.5 hrs",
    difficulty: "Beginner",
    category: "Behavioral",
    skills: ["Behavioral", "STAR", "Communication", "Leadership", "Conflict Resolution", "Storytelling"],
    roles: ["Full-Stack", "Backend", "Frontend", "AI / ML", "Software Engineer", "DevOps"],
  },
  {
    id: "ext-yt-star-engineering",
    title: "Engineering Behavioral Interview Breakdown (STAR + Senior Signals)",
    description:
      "Walk through real staff/senior behavioral prompts covering cross-team disagreements, missed deadlines, and technical leadership.",
    platform: "YouTube",
    url: "https://www.youtube.com/results?search_query=software+engineer+behavioral+interview+STAR+method",
    duration: "1.5 hrs",
    difficulty: "Intermediate",
    category: "Behavioral",
    skills: ["Behavioral", "STAR", "Communication", "Teamwork", "Metrics", "Trade-offs"],
    roles: ["Full-Stack", "Backend", "Frontend", "AI / ML", "Software Engineer"],
  },
  {
    id: "ext-deeplearning-genai",
    title: "Generative AI with Large Language Models & RAG Engineering",
    description:
      "Understand transformer scaling, embeddings, retrieval-augmented generation (RAG), RLHF alignment, and production LLM evaluation.",
    platform: "DeepLearning.AI",
    url: "https://www.coursera.org/learn/generative-ai-with-large-languages-models",
    duration: "16 hrs",
    difficulty: "Intermediate",
    category: "Technical",
    skills: ["LLM", "RAG", "Embeddings", "Vector Search", "Pinecone", "Gemini", "AI", "Python"],
    roles: ["AI / ML", "Full-Stack", "Backend"],
  },
  {
    id: "ext-pinecone-rag-docs",
    title: "Pinecone Vector Database & Hybrid RAG Architecture Guide",
    description:
      "Practical guide to semantic chunking, dense/sparse hybrid retrieval, namespace isolation, and low-latency similarity search.",
    platform: "Docs",
    url: "https://docs.pinecone.io/guides/get-started/overview",
    duration: "2.5 hrs",
    difficulty: "Intermediate",
    category: "System Design",
    skills: ["Pinecone", "Vector", "RAG", "Embeddings", "Semantic Search", "Chunking"],
    roles: ["AI / ML", "Backend", "Full-Stack"],
  },
  {
    id: "ext-mdn-web-perf",
    title: "MDN Web Performance & Core Web Vitals Optimization",
    description:
      "Master critical rendering path, code splitting, lazy hydration, caching headers, and Core Web Vitals (LCP, INP, CLS).",
    platform: "MDN",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance",
    duration: "4 hrs",
    difficulty: "Intermediate",
    category: "Technical",
    skills: ["Performance", "Frontend", "JavaScript", "Caching", "HTML", "CSS", "Web Vitals"],
    roles: ["Frontend", "Full-Stack"],
  },
  {
    id: "ext-fcc-dsa-js",
    title: "Algorithms and Data Structures Mastery (Trees, Graphs & DP)",
    description:
      "Master sliding window, binary search, recursion, graph traversals, and dynamic programming patterns tested in coding rounds.",
    platform: "freeCodeCamp",
    url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/",
    duration: "20 hrs",
    difficulty: "Intermediate",
    category: "Technical",
    skills: ["DSA", "Algorithms", "Data Structures", "Dynamic Programming", "Graphs", "Complexity"],
    roles: ["Full-Stack", "Backend", "Frontend", "Software Engineer"],
  },
  {
    id: "ext-yt-distributed-sys",
    title: "Distributed Systems: Event Queues, Idempotency & Consensus",
    description:
      "Visual walkthrough of Kafka partitioning, dead-letter queues, distributed locks, circuit breakers, and eventual consistency.",
    platform: "YouTube",
    url: "https://www.youtube.com/results?search_query=distributed+systems+kafka+idempotency+circuit+breaker",
    duration: "3 hrs",
    difficulty: "Advanced",
    category: "System Design",
    skills: ["Distributed Systems", "Kafka", "Queues", "Idempotency", "Microservices", "System Design"],
    roles: ["Backend", "Full-Stack", "Systems", "DevOps"],
  },
  {
    id: "ext-fcc-docker-k8s",
    title: "Docker, Kubernetes & CI/CD Pipelines Full Course",
    description:
      "Containerize services, configure health checks, orchestrate rolling deployments, and automate CI/CD workflows.",
    platform: "freeCodeCamp",
    url: "https://www.youtube.com/watch?v=fqMOX6JJhGo",
    duration: "6 hrs",
    difficulty: "Intermediate",
    category: "System Design",
    skills: ["Docker", "Kubernetes", "CI/CD", "AWS", "Cloud", "DevOps", "Containers"],
    roles: ["DevOps", "Backend", "Full-Stack", "Systems"],
  },
  {
    id: "ext-mdn-auth-security",
    title: "OAuth 2.1, JWT Security & Web Application Hardening",
    description:
      "Understand PKCE flows, HttpOnly cookie security, CSRF/XSS mitigation, and row-level authorization boundaries.",
    platform: "MDN",
    url: "https://developer.mozilla.org/en-US/docs/Web/Security",
    duration: "3 hrs",
    difficulty: "Intermediate",
    category: "Technical",
    skills: ["Security", "OAuth", "JWT", "Authentication", "RLS", "HTTPS"],
    roles: ["Backend", "Full-Stack", "Frontend", "Security"],
  },
  {
    id: "ext-ts-handbook",
    title: "TypeScript Official Handbook: Generics, Narrowing & Type Safety",
    description:
      "Build rock-solid full-stack TypeScript APIs and React components using discriminated unions, generics, and schema validation.",
    platform: "Docs",
    url: "https://www.typescriptlang.org/docs/handbook/intro.html",
    duration: "4.5 hrs",
    difficulty: "Intermediate",
    category: "Technical",
    skills: ["TypeScript", "Zod", "Type Safety", "JavaScript", "React", "Node.js"],
    roles: ["Full-Stack", "Frontend", "Backend"],
  },
];

export function rankExternalCourses(
  resumeContext: ResumeContextInfo,
  catalog: ExternalCourseResource[] = EXTERNAL_COURSES_CATALOG
): RankedExternalCourse[] {
  const roleLower = (resumeContext.targetRole || "").toLowerCase();
  const gaps = resumeContext.skillGaps || [];
  const detected = resumeContext.detectedSkills || [];

  return catalog.map((course) => {
    let matchedGap: string | null = null;
    for (const gap of gaps) {
      const gapLower = gap.toLowerCase();
      const gapTokens = gapLower.split(/[\s,/&()-]+/).filter((t) => t.length >= 3);
      const hit = course.skills.some((sk) => {
        const skLow = sk.toLowerCase();
        return (
          gapLower.includes(skLow) ||
          skLow.includes(gapLower) ||
          gapTokens.some((t) => skLow.includes(t) || course.title.toLowerCase().includes(t))
        );
      });
      if (hit) {
        matchedGap = gap;
        break;
      }
    }

    const matchedRole =
      roleLower.length > 0 &&
      course.roles.some((r) => {
        const rLow = r.toLowerCase();
        return (
          roleLower.includes(rLow) ||
          rLow.split(/[\s/]+/).some((tok) => tok.length >= 3 && roleLower.includes(tok))
        );
      });

    const detectedOverlap = course.skills.filter((sk) =>
      detected.some((d) => d.toLowerCase() === sk.toLowerCase())
    ).length;

    const relevanceScore =
      (matchedGap ? 5 : 0) +
      (matchedRole ? 3 : 0) +
      (course.featured ? 2 : 0) +
      Math.min(detectedOverlap, 2);

    const isRecommended = Boolean(matchedGap) || matchedRole;

    return {
      ...course,
      isRecommended,
      matchedGap: matchedGap || course.matchedSkillGap || null,
      matchedRole,
      relevanceScore,
    };
  }).sort((a, b) => b.relevanceScore - a.relevanceScore);
}

const EXT_STORAGE_PREFIX = "preppilot_external_courses_v1";
const EXT_SAVED_PREFIX = "preppilot_external_saved_v1";

export function loadExternalTrackingMap(userId?: string): ExternalTrackingMap {
  if (typeof window === "undefined") return {};
  try {
    const key = userId ? `${EXT_STORAGE_PREFIX}:${userId}` : EXT_STORAGE_PREFIX;
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveExternalTrackingStatus(
  courseId: string,
  status: ExternalTrackingStatus,
  userId?: string
): ExternalTrackingMap {
  const current = loadExternalTrackingMap(userId);
  const next = { ...current };
  if (status === "none") {
    delete next[courseId];
  } else {
    next[courseId] = status;
  }
  if (typeof window !== "undefined") {
    try {
      const key = userId ? `${EXT_STORAGE_PREFIX}:${userId}` : EXT_STORAGE_PREFIX;
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }
  return next;
}

export function loadSavedExternalIds(userId?: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const key = userId ? `${EXT_SAVED_PREFIX}:${userId}` : EXT_SAVED_PREFIX;
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleSavedExternalId(courseId: string, userId?: string): string[] {
  const current = loadSavedExternalIds(userId);
  const exists = current.includes(courseId);
  const next = exists ? current.filter((id) => id !== courseId) : [...current, courseId];
  if (typeof window !== "undefined") {
    try {
      const key = userId ? `${EXT_SAVED_PREFIX}:${userId}` : EXT_SAVED_PREFIX;
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }
  return next;
}
