import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { storage } from "@/lib/storage";
import { listManagedExternalCourses } from "@/lib/external-courses-store";

export const dynamic = "force-dynamic";

const COMMON_TECH_KEYWORDS = [
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "Node.js",
  "PostgreSQL",
  "SQL",
  "Redis",
  "Docker",
  "Kubernetes",
  "Kafka",
  "Python",
  "Java",
  "C++",
  "GraphQL",
  "REST API",
  "System Design",
  "Microservices",
  "AWS",
  "CI/CD",
  "Pinecone",
  "RAG",
  "LLM",
  "OAuth",
  "Tailwind",
  "DSA",
  "Dynamic Programming",
];

function extractTechKeywords(text: string): string[] {
  if (!text) return [];
  const lower = text.toLowerCase();
  return COMMON_TECH_KEYWORDS.filter((kw) => lower.includes(kw.toLowerCase()));
}

function cleanKeywordList(raw: unknown, limit = 8): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const val = typeof item === "string" ? item.trim() : "";
    if (!val) continue;
    const key = val.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(val);
    if (out.length >= limit) break;
  }
  return out;
}

function deriveCourseSkillTags(prog: any, learningPaths: any[]): string[] {
  const combinedText = [
    prog.title,
    prog.description,
    prog.domain,
    prog.category,
    ...learningPaths.flatMap((lp) => [
      lp.title,
      lp.description,
      ...(lp.modules || []).map((m: any) => `${m.title} ${m.description}`),
    ]),
  ]
    .filter(Boolean)
    .join(" ");

  const extracted = extractTechKeywords(combinedText);
  if (extracted.length > 0) return extracted.slice(0, 5);
  return [prog.domain || prog.category || "Engineering", prog.difficulty_level || "Intermediate"];
}

function computeProgramRecommendation(
  prog: any,
  learningPaths: any[],
  targetRole: string,
  skillGaps: string[],
  detectedSkills: string[]
) {
  const haystack = [
    prog.title,
    prog.description,
    prog.domain,
    prog.category,
    ...learningPaths.flatMap((lp) => [
      lp.title,
      lp.description,
      ...(lp.modules || []).map((m: any) => `${m.title} ${m.description}`),
    ]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const matchedGaps: string[] = [];
  for (const gap of skillGaps) {
    const tokens = gap
      .toLowerCase()
      .split(/[\s,/&()-]+/)
      .filter((t) => t.length >= 3);
    if (
      haystack.includes(gap.toLowerCase()) ||
      tokens.some((tok) => haystack.includes(tok))
    ) {
      matchedGaps.push(gap);
    }
  }

  const matchedSkills: string[] = [];
  for (const sk of detectedSkills) {
    if (haystack.includes(sk.toLowerCase())) {
      matchedSkills.push(sk);
    }
  }

  const roleTokens = targetRole
    .toLowerCase()
    .split(/[\s,/&()-]+/)
    .filter((t) => t.length >= 3 && !["engineer", "developer", "specialist"].includes(t));

  const roleMatches =
    targetRole.trim().length > 0 &&
    (haystack.includes(targetRole.toLowerCase()) ||
      roleTokens.some((tok) => haystack.includes(tok)) ||
      (targetRole.toLowerCase().includes("full") &&
        (haystack.includes("full-stack") ||
          haystack.includes("distributed") ||
          haystack.includes("react") ||
          haystack.includes("node"))) ||
      (targetRole.toLowerCase().includes("backend") &&
        (haystack.includes("backend") ||
          haystack.includes("postgres") ||
          haystack.includes("distributed"))) ||
      (targetRole.toLowerCase().includes("frontend") &&
        (haystack.includes("frontend") || haystack.includes("react") || haystack.includes("next"))) ||
      ((targetRole.toLowerCase().includes("ai") || targetRole.toLowerCase().includes("ml")) &&
        (haystack.includes("ai") || haystack.includes("rag") || haystack.includes("vector"))));

  const relevanceScore = matchedGaps.length * 3 + (roleMatches ? 2 : 0) + matchedSkills.length;
  const isRecommended = matchedGaps.length > 0 || roleMatches;

  let recommendationReason = "";
  if (matchedGaps.length > 0) {
    recommendationReason = `Closes resume skill gap in ${matchedGaps.slice(0, 2).join(" & ")}`;
  } else if (roleMatches) {
    recommendationReason = `Aligned with your ${targetRole} target track`;
  }

  return {
    isRecommended,
    relevanceScore,
    matchedGaps: matchedGaps.slice(0, 4),
    matchedSkills: matchedSkills.slice(0, 4),
    recommendationReason,
  };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthenticated. Please log in to view programmes." },
        { status: 401 }
      );
    }

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Database client is not available." },
        { status: 500 }
      );
    }

    // 1. Fetch all ACTIVE programmes published in Supabase with nested learning paths & modules
    const { data: dbPrograms, error: progErr } = await supabase
      .from("programs")
      .select("*, learning_paths(*, learning_modules(*))")
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (progErr) throw progErr;

    // 2. Fetch student's enrollments from program_enrollments
    const { data: enrollments, error: enrErr } = await supabase
      .from("program_enrollments")
      .select("*")
      .eq("user_id", user.id);

    if (enrErr) throw enrErr;

    const enrollmentMap = new Map<string, any>();
    (enrollments || []).forEach((e) => {
      enrollmentMap.set(e.program_id, e);
    });

    // 3. Fetch student's module progress from module_progress
    const { data: userModuleProgress, error: mpErr } = await supabase
      .from("module_progress")
      .select("*")
      .eq("user_id", user.id);

    if (mpErr) throw mpErr;

    const completedModuleIds = new Set<string>();
    const moduleProgressMap = new Map<string, any>();
    (userModuleProgress || []).forEach((mp) => {
      moduleProgressMap.set(mp.module_id, mp);
      if (mp.status === "completed") {
        completedModuleIds.add(mp.module_id);
      }
    });

    // 4. Fetch user profile & latest resume ATS analysis for personalized recommendations
    let profile: any = null;
    try {
      const { data: profData } = await supabase
        .from("profiles")
        .select("full_name, target_role, resume_text")
        .eq("id", user.id)
        .maybeSingle();
      profile = profData;
    } catch {
      profile = null;
    }
    if (!profile) {
      profile = await storage.getProfile(user.id).catch(() => null);
    }

    let latestResumeAnalysis: any = null;
    try {
      const { data: raRows } = await supabase
        .from("resume_analyses")
        .select(
          "id, file_name, target_role, ats_score, strengths, weaknesses, missing_keywords, improvement_suggestions, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1);
      if (raRows && raRows.length > 0) {
        latestResumeAnalysis = raRows[0];
      }
    } catch {
      latestResumeAnalysis = null;
    }

    const targetRole =
      latestResumeAnalysis?.target_role ||
      profile?.target_role ||
      user.targetRole ||
      "Full-Stack Engineer";

    const missingKeywordsObj = latestResumeAnalysis?.missing_keywords || {};
    const rawMissingKeywords = cleanKeywordList(missingKeywordsObj?.missing_keywords, 6);
    const rawFoundKeywords = cleanKeywordList(missingKeywordsObj?.found_keywords, 8);
    const rawWeaknesses = cleanKeywordList(latestResumeAnalysis?.weaknesses, 4);

    // Combine explicit missing keywords + concise weakness tags + fallback role gaps
    const skillGaps = cleanKeywordList(
      [
        ...rawMissingKeywords,
        ...rawWeaknesses.map((w) => (w.length > 48 ? w.slice(0, 45) + "..." : w)),
      ],
      6
    );

    const profileResumeText = profile?.resume_text?.trim() || "";
    const detectedSkills = cleanKeywordList(
      [...rawFoundKeywords, ...extractTechKeywords(profileResumeText)],
      10
    );

    const hasResume = Boolean(latestResumeAnalysis || profileResumeText.length >= 80);

    // 5. Transform programmes with real progress, path summaries, modules, and resume/role match
    let totalModulesAcrossEnrolled = 0;
    let completedModulesAcrossEnrolled = 0;
    const myLearningPathsList: any[] = [];
    const completedModulesList: any[] = [];
    let nextPendingModule: any = null;

    const availablePrograms = (dbPrograms || []).map((prog: any) => {
      const isEnrolled = enrollmentMap.has(prog.id);
      const enrollment = enrollmentMap.get(prog.id) || null;

      const rawPaths = Array.isArray(prog.learning_paths) ? prog.learning_paths : [];
      const activePaths = rawPaths
        .filter((lp: any) => lp.status !== "draft" && lp.status !== "inactive")
        .sort((a: any, b: any) => (a.display_order ?? 0) - (b.display_order ?? 0));

      let programTotalModules = 0;
      let programCompletedModules = 0;

      const learningPaths = activePaths.map((lp: any) => {
        const rawMods = Array.isArray(lp.learning_modules) ? lp.learning_modules : [];
        const sortedMods = [...rawMods].sort(
          (a: any, b: any) => (a.display_order ?? 0) - (b.display_order ?? 0)
        );

        let pathCompletedCount = 0;
        const modules = sortedMods.map((m: any, idx: number) => {
          const isCompleted = completedModuleIds.has(m.id);
          const progRecord = moduleProgressMap.get(m.id);

          if (isCompleted) {
            pathCompletedCount += 1;
            if (isEnrolled) {
              completedModulesList.push({
                id: m.id,
                title: m.title,
                pathId: lp.id,
                pathTitle: lp.title,
                programId: prog.id,
                programTitle: prog.title,
                duration: m.estimated_duration || "45 mins",
                completionDate: progRecord?.completion_date || progRecord?.updated_at || null,
              });
            }
          } else if (isEnrolled && !nextPendingModule) {
            nextPendingModule = {
              id: m.id,
              title: m.title,
              description: m.description,
              duration: m.estimated_duration || "45 mins",
              displayOrder: m.display_order ?? idx + 1,
              pathId: lp.id,
              pathTitle: lp.title,
              programId: prog.id,
              programTitle: prog.title,
              learningObjectives: Array.isArray(m.learning_objectives) ? m.learning_objectives : [],
              resourceUrl: m.resource_url || null,
            };
          }

          return {
            id: m.id,
            learningPathId: m.learning_path_id,
            title: m.title,
            description: m.description || "",
            content: m.content || null,
            learningObjectives: Array.isArray(m.learning_objectives) ? m.learning_objectives : [],
            resourceUrl: m.resource_url || null,
            estimatedDuration: m.estimated_duration || "45 mins",
            displayOrder: m.display_order ?? idx + 1,
            isCompleted,
            completionDate: progRecord?.completion_date || null,
          };
        });

        programTotalModules += modules.length;
        programCompletedModules += pathCompletedCount;

        const pathProgress =
          modules.length > 0 ? Math.round((pathCompletedCount / modules.length) * 100) : 0;

        const pathObj = {
          id: lp.id,
          programId: prog.id,
          programTitle: prog.title,
          title: lp.title,
          description: lp.description || "",
          domain: lp.domain || prog.domain || "General",
          difficultyLevel: lp.difficulty_level || "Intermediate",
          duration: lp.duration || "4 Weeks",
          modulesCount: modules.length,
          completedCount: pathCompletedCount,
          progress: pathProgress,
          modules,
        };

        if (isEnrolled) {
          myLearningPathsList.push(pathObj);
        }

        return pathObj;
      });

      if (isEnrolled) {
        totalModulesAcrossEnrolled += programTotalModules;
        completedModulesAcrossEnrolled += programCompletedModules;
      }

      const calculatedProgramProgress =
        programTotalModules > 0
          ? Math.round((programCompletedModules / programTotalModules) * 100)
          : Number(enrollment?.progress || 0);

      const skillTags = deriveCourseSkillTags(prog, learningPaths);
      const rec = computeProgramRecommendation(
        prog,
        learningPaths,
        targetRole,
        skillGaps,
        detectedSkills
      );

      return {
        id: prog.id,
        title: prog.title,
        description: prog.description || "",
        domain: prog.domain || prog.category || "General",
        category: prog.category || prog.domain || "General",
        difficultyLevel: prog.difficulty_level || "Intermediate",
        duration: prog.duration || "6 Weeks",
        thumbnailUrl: prog.thumbnail_url || null,
        status: prog.status,
        createdAt: prog.created_at,
        isEnrolled,
        enrollmentId: enrollment?.id || null,
        enrollmentStatus: enrollment?.status || (isEnrolled ? "enrolled" : null),
        progress: calculatedProgramProgress,
        totalModulesCount: programTotalModules,
        completedModulesCount: programCompletedModules,
        learningPathsCount: learningPaths.length,
        learningPaths,
        skillTags,
        isRecommended: rec.isRecommended,
        relevanceScore: rec.relevanceScore,
        matchedGaps: rec.matchedGaps,
        matchedSkills: rec.matchedSkills,
        recommendationReason: rec.recommendationReason,
      };
    });

    // Sort recommended courses higher while keeping enrolled courses accessible
    availablePrograms.sort((a: any, b: any) => {
      if (a.isRecommended !== b.isRecommended) return a.isRecommended ? -1 : 1;
      if (b.relevanceScore !== a.relevanceScore) return b.relevanceScore - a.relevanceScore;
      return 0;
    });

    const enrolledPrograms = availablePrograms.filter((p: any) => p.isEnrolled);
    const totalModulesCatalog = availablePrograms.reduce(
      (sum: number, p: any) => sum + p.totalModulesCount,
      0
    );
    const completedModulesCatalog = availablePrograms.reduce(
      (sum: number, p: any) => sum + p.completedModulesCount,
      0
    );

    const overallProgress =
      totalModulesAcrossEnrolled > 0
        ? Math.round((completedModulesAcrossEnrolled / totalModulesAcrossEnrolled) * 100)
        : totalModulesCatalog > 0
        ? Math.round((completedModulesCatalog / totalModulesCatalog) * 100)
        : 0;

    const managedExternal = await listManagedExternalCourses();
    const activeExternalCourses = managedExternal.filter((c) => c.active !== false);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        fullName: profile?.full_name || user.fullName || "Learner",
        targetRole,
      },
      resumeContext: {
        hasResume,
        targetRole,
        atsScore: latestResumeAnalysis?.ats_score ?? null,
        fileName: latestResumeAnalysis?.file_name ?? null,
        lastAnalyzedAt: latestResumeAnalysis?.created_at ?? null,
        skillGaps,
        detectedSkills,
      },
      availablePrograms,
      enrolledPrograms,
      myLearningPaths: myLearningPathsList,
      completedModules: completedModulesList,
      nextPendingModule,
      externalCourses: activeExternalCourses,
      stats: {
        totalPrograms: availablePrograms.length,
        enrolledCount: enrolledPrograms.length,
        totalPaths: availablePrograms.reduce(
          (sum: number, p: any) => sum + p.learningPathsCount,
          0
        ),
        totalModules: totalModulesCatalog,
        completedModules: completedModulesCatalog,
        enrolledTotalModules: totalModulesAcrossEnrolled,
        enrolledCompletedModules: completedModulesAcrossEnrolled,
        overallProgress,
      },
    });
  } catch (err: any) {
    console.error("Student programmes GET error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch student programmes", details: err.message },
      { status: 500 }
    );
  }
}
