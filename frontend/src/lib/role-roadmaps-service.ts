import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdminClient } from "@/lib/admin-auth";
import {
  DEFAULT_ROLE_ROADMAPS,
  type TechStackCategory,
} from "@/lib/role-roadmaps-catalog";

export interface StudentRoadmapPhaseItem {
  id: string;
  learningPathId: string;
  phaseNumber: number;
  title: string;
  description: string;
  syllabusTopics: string[];
  techTools: string[];
  miniProject: string;
  estimatedWeeks: string;
  displayOrder: number;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface StudentRoleRoadmapSummary {
  id: string;
  slug: string;
  roleTitle: string;
  tagline: string;
  overview: string;
  domain: string;
  difficultyLevel: string;
  estimatedDuration: string;
  techStack: TechStackCategory[];
  howToAchieveSteps: string[];
  displayOrder: number;
  phasesCount: number;
  totalTopicsCount: number;
  completedPhasesCount: number;
  completionPercent: number;
  status: string;
}

export interface StudentRoleRoadmapDetail extends StudentRoleRoadmapSummary {
  phases: StudentRoadmapPhaseItem[];
}

function isMissingMigrationError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  return (
    err.code === "42P01" ||
    err.code === "42703" ||
    err.code === "PGRST204" ||
    /roadmap_modules|student_roadmap_progress|role_title|tech_stack/i.test(err.message || "")
  );
}

function normalizeTechStack(raw: unknown): TechStackCategory[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const obj = item as Record<string, unknown>;
      const category = typeof obj.category === "string" ? obj.category.trim() : "";
      const tools = Array.isArray(obj.tools)
        ? obj.tools.map((t) => (typeof t === "string" ? t.trim() : "")).filter(Boolean)
        : [];
      return category && tools.length > 0 ? { category, tools } : null;
    })
    .filter((item): item is TechStackCategory => Boolean(item));
}

function normalizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => (typeof item === "string" ? item.trim() : "")).filter(Boolean);
}

function slugifyRole(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Seeds the 7 default flagship Role Roadmaps into Supabase once if the upgraded
 * schema is present and zero role roadmaps (`program_id IS NULL`) exist yet.
 */
export async function ensureFlagshipRoleRoadmapsSeeded(): Promise<{ migrationRequired: boolean }> {
  const adminDb = getSupabaseAdminClient();
  if (!adminDb) return { migrationRequired: false };

  const { data: existingRolePaths, error: checkErr } = await adminDb
    .from("learning_paths")
    .select("id")
    .is("program_id", null)
    .limit(1);

  if (checkErr) {
    if (isMissingMigrationError(checkErr)) {
      return { migrationRequired: true };
    }
    return { migrationRequired: false };
  }

  // Already seeded or admin-managed role roadmaps exist — do not overwrite or re-create deleted entries
  if (Array.isArray(existingRolePaths) && existingRolePaths.length > 0) {
    return { migrationRequired: false };
  }

  for (const blueprint of DEFAULT_ROLE_ROADMAPS) {
    const { data: existingBySlug } = await adminDb
      .from("learning_paths")
      .select("id")
      .eq("slug", blueprint.slug)
      .maybeSingle();

    let pathId = existingBySlug?.id as string | undefined;
    if (!pathId) {
      const { data: insertedPath, error: insertPathErr } = await adminDb
        .from("learning_paths")
        .insert({
          program_id: null,
          slug: blueprint.slug,
          role_title: blueprint.roleTitle,
          title: blueprint.roleTitle,
          tagline: blueprint.tagline,
          overview: blueprint.overview,
          description: blueprint.tagline,
          domain: blueprint.domain,
          difficulty_level: blueprint.difficultyLevel,
          duration: blueprint.estimatedDuration,
          estimated_duration: blueprint.estimatedDuration,
          tech_stack: blueprint.techStack,
          how_to_achieve_steps: blueprint.howToAchieveSteps,
          status: "active",
          display_order: blueprint.displayOrder,
        })
        .select("id")
        .single();

      if (insertPathErr) {
        if (isMissingMigrationError(insertPathErr)) {
          return { migrationRequired: true };
        }
        continue;
      }
      pathId = insertedPath.id;
    }

    if (pathId) {
      const { count } = await adminDb
        .from("roadmap_modules")
        .select("id", { count: "exact", head: true })
        .eq("learning_path_id", pathId);

      if ((count || 0) === 0 && blueprint.phases.length > 0) {
        const { error: phaseErr } = await adminDb.from("roadmap_modules").insert(
          blueprint.phases.map((p, idx) => ({
            learning_path_id: pathId,
            phase_number: p.phaseNumber || idx + 1,
            title: p.title,
            description: p.description,
            syllabus_topics: p.syllabusTopics,
            tech_tools: p.techTools,
            mini_project: p.miniProject,
            estimated_weeks: p.estimatedWeeks,
            display_order: idx + 1,
          }))
        );
        if (phaseErr && isMissingMigrationError(phaseErr)) {
          return { migrationRequired: true };
        }
      }
    }
  }

  return { migrationRequired: false };
}

function mapCatalogFallbackList(): StudentRoleRoadmapDetail[] {
  return DEFAULT_ROLE_ROADMAPS.map((bp) => {
    const phases: StudentRoadmapPhaseItem[] = bp.phases.map((p, idx) => ({
      id: `preview-${bp.slug}-phase-${idx + 1}`,
      learningPathId: `preview-${bp.slug}`,
      phaseNumber: p.phaseNumber,
      title: p.title,
      description: p.description,
      syllabusTopics: p.syllabusTopics,
      techTools: p.techTools,
      miniProject: p.miniProject,
      estimatedWeeks: p.estimatedWeeks,
      displayOrder: idx + 1,
      isCompleted: false,
      completedAt: null,
    }));

    return {
      id: `preview-${bp.slug}`,
      slug: bp.slug,
      roleTitle: bp.roleTitle,
      tagline: bp.tagline,
      overview: bp.overview,
      domain: bp.domain,
      difficultyLevel: bp.difficultyLevel,
      estimatedDuration: bp.estimatedDuration,
      techStack: bp.techStack,
      howToAchieveSteps: bp.howToAchieveSteps,
      displayOrder: bp.displayOrder,
      phasesCount: phases.length,
      totalTopicsCount: phases.reduce((acc, p) => acc + p.syllabusTopics.length, 0),
      completedPhasesCount: 0,
      completionPercent: 0,
      status: "active",
      phases,
    };
  });
}

export async function listStudentRoleRoadmaps(
  supabase: SupabaseClient,
  userId: string
): Promise<{ migrationRequired: boolean; roadmaps: StudentRoleRoadmapSummary[] }> {
  const seedStatus = await ensureFlagshipRoleRoadmapsSeeded();
  if (seedStatus.migrationRequired) {
    return {
      migrationRequired: true,
      roadmaps: mapCatalogFallbackList().map(({ phases: _phases, ...summary }) => summary),
    };
  }

  const { data: paths, error: pathsErr } = await supabase
    .from("learning_paths")
    .select(
      `
      id,
      program_id,
      slug,
      role_title,
      title,
      tagline,
      overview,
      description,
      domain,
      difficulty_level,
      duration,
      estimated_duration,
      tech_stack,
      how_to_achieve_steps,
      status,
      display_order,
      roadmap_modules (
        id,
        syllabus_topics
      )
    `
    )
    .eq("status", "active")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (pathsErr) {
    if (isMissingMigrationError(pathsErr)) {
      return {
        migrationRequired: true,
        roadmaps: mapCatalogFallbackList().map(({ phases: _phases, ...summary }) => summary),
      };
    }
    throw pathsErr;
  }

  const { data: progressRows, error: progErr } = await supabase
    .from("student_roadmap_progress")
    .select("learning_path_id, module_id, is_completed")
    .eq("user_id", userId)
    .eq("is_completed", true);

  const completedByModule = new Set<string>();
  if (!progErr && Array.isArray(progressRows)) {
    for (const r of progressRows) {
      if (r.is_completed && r.module_id) completedByModule.add(r.module_id);
    }
  }

  const mapped: StudentRoleRoadmapSummary[] = (paths || [])
    .filter((row: Record<string, unknown>) => {
      // Show standalone Role Roadmaps OR any learning path with roadmap phases / tech_stack
      const phases = Array.isArray(row.roadmap_modules) ? row.roadmap_modules : [];
      const stack = normalizeTechStack(row.tech_stack);
      return Boolean(row.slug) && (row.program_id == null || phases.length > 0 || stack.length > 0);
    })
    .map((row: Record<string, unknown>) => {
      const roleTitle = String(row.role_title || row.title || "Career Role");
      const rawPhases = Array.isArray(row.roadmap_modules)
        ? (row.roadmap_modules as Array<{ id: string; syllabus_topics?: unknown }>)
        : [];
      const phasesCount = rawPhases.length;
      const totalTopicsCount = rawPhases.reduce(
        (acc, p) => acc + normalizeStringArray(p.syllabus_topics).length,
        0
      );
      const completedPhasesCount = rawPhases.filter((p) => completedByModule.has(p.id)).length;
      const completionPercent =
        phasesCount > 0 ? Math.round((completedPhasesCount / phasesCount) * 100) : 0;

      return {
        id: String(row.id),
        slug: String(row.slug || slugifyRole(roleTitle)),
        roleTitle,
        tagline: String(row.tagline || row.description || ""),
        overview: String(row.overview || row.description || ""),
        domain: String(row.domain || "Software Engineering"),
        difficultyLevel: String(row.difficulty_level || "Intermediate"),
        estimatedDuration: String(row.estimated_duration || row.duration || "12 Weeks"),
        techStack: normalizeTechStack(row.tech_stack),
        howToAchieveSteps: normalizeStringArray(row.how_to_achieve_steps),
        displayOrder: Number(row.display_order || 0),
        phasesCount,
        totalTopicsCount,
        completedPhasesCount,
        completionPercent,
        status: String(row.status || "active"),
      };
    });

  return {
    migrationRequired: Boolean(progErr && isMissingMigrationError(progErr)),
    roadmaps: mapped,
  };
}

export async function getStudentRoleRoadmapBySlug(
  supabase: SupabaseClient,
  userId: string,
  slug: string
): Promise<{ migrationRequired: boolean; roadmap: StudentRoleRoadmapDetail | null }> {
  const seedStatus = await ensureFlagshipRoleRoadmapsSeeded();
  if (seedStatus.migrationRequired) {
    const fallback = mapCatalogFallbackList().find((item) => item.slug === slug) || null;
    return { migrationRequired: true, roadmap: fallback };
  }

  const { data: pathRow, error: pathErr } = await supabase
    .from("learning_paths")
    .select(
      `
      id,
      program_id,
      slug,
      role_title,
      title,
      tagline,
      overview,
      description,
      domain,
      difficulty_level,
      duration,
      estimated_duration,
      tech_stack,
      how_to_achieve_steps,
      status,
      display_order,
      roadmap_modules (
        id,
        learning_path_id,
        phase_number,
        title,
        description,
        syllabus_topics,
        tech_tools,
        mini_project,
        estimated_weeks,
        display_order
      )
    `
    )
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (pathErr) {
    if (isMissingMigrationError(pathErr)) {
      const fallback = mapCatalogFallbackList().find((item) => item.slug === slug) || null;
      return { migrationRequired: true, roadmap: fallback };
    }
    throw pathErr;
  }

  if (!pathRow) {
    return { migrationRequired: false, roadmap: null };
  }

  const { data: progressRows, error: progErr } = await supabase
    .from("student_roadmap_progress")
    .select("module_id, is_completed, completed_at")
    .eq("user_id", userId)
    .eq("learning_path_id", pathRow.id);

  const progressMap = new Map<string, { isCompleted: boolean; completedAt: string | null }>();
  if (!progErr && Array.isArray(progressRows)) {
    for (const r of progressRows) {
      progressMap.set(r.module_id, {
        isCompleted: Boolean(r.is_completed),
        completedAt: r.completed_at || null,
      });
    }
  }

  const rawPhases = Array.isArray(pathRow.roadmap_modules) ? pathRow.roadmap_modules : [];
  const sortedPhases = [...rawPhases].sort(
    (a, b) => (a.display_order || a.phase_number || 0) - (b.display_order || b.phase_number || 0)
  );

  const phases: StudentRoadmapPhaseItem[] = sortedPhases.map((p, idx) => {
    const progress = progressMap.get(p.id);
    return {
      id: p.id,
      learningPathId: p.learning_path_id || pathRow.id,
      phaseNumber: p.phase_number || idx + 1,
      title: p.title,
      description: p.description || "",
      syllabusTopics: normalizeStringArray(p.syllabus_topics),
      techTools: normalizeStringArray(p.tech_tools),
      miniProject: p.mini_project || "",
      estimatedWeeks: p.estimated_weeks || "2 Weeks",
      displayOrder: p.display_order || idx + 1,
      isCompleted: Boolean(progress?.isCompleted),
      completedAt: progress?.completedAt || null,
    };
  });

  const completedPhasesCount = phases.filter((p) => p.isCompleted).length;
  const phasesCount = phases.length;
  const completionPercent =
    phasesCount > 0 ? Math.round((completedPhasesCount / phasesCount) * 100) : 0;
  const roleTitle = String(pathRow.role_title || pathRow.title || "Career Role");

  return {
    migrationRequired: Boolean(progErr && isMissingMigrationError(progErr)),
    roadmap: {
      id: pathRow.id,
      slug: pathRow.slug || slug,
      roleTitle,
      tagline: String(pathRow.tagline || pathRow.description || ""),
      overview: String(pathRow.overview || pathRow.description || ""),
      domain: String(pathRow.domain || "Software Engineering"),
      difficultyLevel: String(pathRow.difficulty_level || "Intermediate"),
      estimatedDuration: String(pathRow.estimated_duration || pathRow.duration || "12 Weeks"),
      techStack: normalizeTechStack(pathRow.tech_stack),
      howToAchieveSteps: normalizeStringArray(pathRow.how_to_achieve_steps),
      displayOrder: Number(pathRow.display_order || 0),
      phasesCount,
      totalTopicsCount: phases.reduce((acc, p) => acc + p.syllabusTopics.length, 0),
      completedPhasesCount,
      completionPercent,
      status: String(pathRow.status || "active"),
      phases,
    },
  };
}
