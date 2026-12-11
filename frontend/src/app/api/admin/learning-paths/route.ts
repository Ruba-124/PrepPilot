import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser, getSupabaseAdminClient, logAdminAuditAction } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { ensureFlagshipRoleRoadmapsSeeded } from "@/lib/role-roadmaps-service";

export const dynamic = "force-dynamic";

export interface TechStackCategory {
  category: string;
  tools: string[];
}

export interface AdminRoadmapPhaseInput {
  id?: string;
  phaseNumber?: number;
  title: string;
  description?: string;
  syllabusTopics?: string[];
  techTools?: string[];
  miniProject?: string;
  estimatedWeeks?: string;
}

function slugify(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeRoadmapDifficulty(val?: string): "Beginner" | "Intermediate" | "Advanced" {
  const lower = (val || "Intermediate").toLowerCase().trim();
  if (lower === "beginner" || lower === "foundational") return "Beginner";
  if (lower === "advanced") return "Advanced";
  return "Intermediate";
}

function normalizeStatus(val?: string): "active" | "draft" | "inactive" {
  const lower = (val || "active").toLowerCase().trim();
  if (lower === "draft") return "draft";
  if (lower === "inactive") return "inactive";
  return "active";
}

function sanitizeStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((item) => String(item || "").trim()).filter(Boolean);
  }
  if (typeof val === "string") {
    return val
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function sanitizeTechStack(val: unknown): TechStackCategory[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((group: any) => ({
      category: String(group?.category || "").trim(),
      tools: sanitizeStringArray(group?.tools),
    }))
    .filter((group) => group.category.length > 0 || group.tools.length > 0);
}

function isMissingSchemaError(err: any): boolean {
  const msg = String(err?.message || err?.details || "");
  return (
    /roadmap_modules|role_title|how_to_achieve_steps|estimated_duration|tech_stack|does not exist|schema cache/i.test(
      msg
    )
  );
}

function formatRoadmapRow(lp: any, progressCountByPath: Map<string, number>, enrolCountByProgram: Map<string, number>) {
  const rawPhases = Array.isArray(lp.roadmap_modules)
    ? lp.roadmap_modules
    : Array.isArray(lp.learning_modules)
    ? lp.learning_modules
    : [];

  const phases = [...rawPhases]
    .sort((a: any, b: any) => (a.display_order ?? a.phase_number ?? 0) - (b.display_order ?? b.phase_number ?? 0))
    .map((m: any, idx: number) => {
      const topics = Array.isArray(m.syllabus_topics)
        ? m.syllabus_topics.map((t: any) => String(t))
        : Array.isArray(m.learning_objectives)
        ? m.learning_objectives.map((t: any) => String(t))
        : [];
      const tools = Array.isArray(m.tech_tools) ? m.tech_tools.map((t: any) => String(t)) : [];
      return {
        id: m.id,
        learningPathId: m.learning_path_id,
        phaseNumber: m.phase_number ?? idx + 1,
        title: m.title,
        description: m.description || "",
        syllabusTopics: topics,
        techTools: tools,
        miniProject: m.mini_project || "",
        estimatedWeeks: m.estimated_weeks || m.estimated_duration || "2 Weeks",
        displayOrder: m.display_order ?? idx + 1,
      };
    });

  const totalTopicsCount = phases.reduce(
    (sum: number, p: any) => sum + (p.syllabusTopics?.length || 0),
    0
  );

  const techStack = sanitizeTechStack(lp.tech_stack);
  const howToAchieveSteps = Array.isArray(lp.how_to_achieve_steps)
    ? lp.how_to_achieve_steps.map((s: any) => String(s)).filter(Boolean)
    : [];

  const directProgressLearners = progressCountByPath.get(lp.id) || 0;
  const legacyEnrols = lp.program_id ? enrolCountByProgram.get(lp.program_id) || 0 : 0;

  return {
    id: lp.id,
    programId: lp.program_id || null,
    slug: lp.slug || slugify(lp.role_title || lp.title || lp.id),
    roleTitle: lp.role_title || lp.title || "Role Roadmap",
    title: lp.title || lp.role_title || "Role Roadmap",
    tagline: lp.tagline || lp.description || "",
    overview: lp.overview || lp.description || "",
    domain: lp.domain || "Software Engineering",
    difficultyLevel: normalizeRoadmapDifficulty(lp.difficulty_level),
    estimatedDuration: lp.estimated_duration || lp.duration || "12 Weeks",
    techStack,
    howToAchieveSteps,
    status: normalizeStatus(lp.status),
    displayOrder: lp.display_order ?? 0,
    phasesCount: phases.length,
    totalTopicsCount,
    enrolledCount: Math.max(directProgressLearners, legacyEnrols),
    phases,
    createdAt: lp.created_at,
    updatedAt: lp.updated_at,
  };
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.statusCode });
  }

  try {
    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.toLowerCase().trim() || "";
    const statusFilter = (searchParams.get("status") || "all").toLowerCase().trim();

    await ensureFlagshipRoleRoadmapsSeeded().catch(() => undefined);

    let migrationRequired = false;
    let rawPaths: any[] = [];

    const primaryRes = await supabase
      .from("learning_paths")
      .select("*, roadmap_modules(*)")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (primaryRes.error) {
      if (isMissingSchemaError(primaryRes.error)) {
        migrationRequired = true;
        const legacyRes = await supabase
          .from("learning_paths")
          .select("*, learning_modules(*)")
          .order("display_order", { ascending: true })
          .order("created_at", { ascending: false });
        if (legacyRes.error) throw legacyRes.error;
        rawPaths = legacyRes.data || [];
      } else {
        throw primaryRes.error;
      }
    } else {
      rawPaths = primaryRes.data || [];
    }

    // Fetch enrolments & roadmap progress safely
    const [enrolRes, roadmapProgRes] = await Promise.all([
      supabase.from("program_enrollments").select("program_id, user_id"),
      supabase.from("student_roadmap_progress").select("learning_path_id, user_id"),
    ]);

    const enrolCountByProgram = new Map<string, number>();
    (enrolRes.data || []).forEach((e: any) => {
      if (e.program_id) {
        enrolCountByProgram.set(e.program_id, (enrolCountByProgram.get(e.program_id) || 0) + 1);
      }
    });

    const usersByPath = new Map<string, Set<string>>();
    if (!roadmapProgRes.error) {
      (roadmapProgRes.data || []).forEach((rp: any) => {
        if (rp.learning_path_id && rp.user_id) {
          const set = usersByPath.get(rp.learning_path_id) || new Set<string>();
          set.add(rp.user_id);
          usersByPath.set(rp.learning_path_id, set);
        }
      });
    } else if (isMissingSchemaError(roadmapProgRes.error)) {
      migrationRequired = true;
    }

    const progressCountByPath = new Map<string, number>();
    usersByPath.forEach((set, pathId) => progressCountByPath.set(pathId, set.size));

    let roadmaps = rawPaths.map((lp) =>
      formatRoadmapRow(lp, progressCountByPath, enrolCountByProgram)
    );

    if (statusFilter !== "all") {
      roadmaps = roadmaps.filter((r) => r.status === statusFilter);
    }

    if (search) {
      roadmaps = roadmaps.filter((r) => {
        const techMatch = r.techStack.some(
          (g) =>
            g.category.toLowerCase().includes(search) ||
            g.tools.some((t) => t.toLowerCase().includes(search))
        );
        return (
          r.roleTitle.toLowerCase().includes(search) ||
          r.tagline.toLowerCase().includes(search) ||
          r.overview.toLowerCase().includes(search) ||
          r.domain.toLowerCase().includes(search) ||
          r.slug.toLowerCase().includes(search) ||
          techMatch
        );
      });
    }

    return NextResponse.json(
      {
        success: true,
        migrationRequired,
        roadmaps,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: any) {
    console.error("Admin learning-paths GET error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load role roadmaps", details: err.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.statusCode });
  }

  try {
    const body = await request.json();
    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    // Legacy single module / sub-path support if called directly
    if (body.entityType === "module" && body.learningPathId) {
      const {
        learningPathId,
        title,
        description,
        content,
        resourceUrl,
        estimatedDuration,
        learningObjectives,
      } = body;

      if (!title?.trim()) {
        return NextResponse.json(
          { success: false, error: "learningPathId and topic title are required." },
          { status: 400 }
        );
      }

      const { data: existingMods } = await supabase
        .from("learning_modules")
        .select("display_order")
        .eq("learning_path_id", learningPathId);

      const nextOrder =
        Math.max(0, ...(existingMods || []).map((m: any) => m.display_order ?? 0)) + 1;

      const { data: createdModule, error } = await supabase
        .from("learning_modules")
        .insert({
          learning_path_id: learningPathId,
          title: String(title).trim(),
          description: String(description || "").trim(),
          content: content ? String(content).trim() : null,
          resource_url: resourceUrl ? String(resourceUrl).trim() : null,
          estimated_duration: String(estimatedDuration || "45 mins").trim(),
          learning_objectives: sanitizeStringArray(learningObjectives),
          display_order: nextOrder,
        })
        .select()
        .single();

      if (error) throw error;
      return NextResponse.json({ success: true, module: createdModule });
    }

    // Create Role-Based Learning Path + Ordered Syllabus Phases
    const roleTitle = String(body.roleTitle || body.title || "").trim();
    if (roleTitle.length < 2) {
      return NextResponse.json(
        { success: false, error: "Role Title must be at least 2 characters." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(body.slug ? String(body.slug) : roleTitle) || `role-${Date.now()}`;
    const { data: slugConflict } = await supabase
      .from("learning_paths")
      .select("id")
      .eq("slug", baseSlug)
      .maybeSingle();

    const finalSlug = slugConflict ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}` : baseSlug;

    const tagline = String(body.tagline || "").trim();
    const overview = String(body.overview || body.description || "").trim();
    const domain = String(body.domain || "Software Engineering").trim();
    const difficultyLevel = normalizeRoadmapDifficulty(body.difficultyLevel);
    const estimatedDuration = String(body.estimatedDuration || body.duration || "12 Weeks").trim();
    const status = normalizeStatus(body.status);
    const techStack = sanitizeTechStack(body.techStack);
    const howToAchieveSteps = Array.isArray(body.howToAchieveSteps)
      ? body.howToAchieveSteps.map((s: any) => String(s || "").trim()).filter(Boolean)
      : [];

    const { data: existingOrders } = await supabase
      .from("learning_paths")
      .select("display_order");
    const nextOrder =
      Math.max(0, ...(existingOrders || []).map((r: any) => r.display_order ?? 0)) + 1;

    const insertPayload: Record<string, any> = {
      program_id: body.programId || null,
      slug: finalSlug,
      role_title: roleTitle,
      title: roleTitle,
      tagline,
      overview,
      description: tagline || overview,
      domain,
      difficulty_level: difficultyLevel,
      estimated_duration: estimatedDuration,
      duration: estimatedDuration,
      tech_stack: techStack,
      how_to_achieve_steps: howToAchieveSteps,
      status,
      display_order: nextOrder,
      updated_at: new Date().toISOString(),
    };

    const { data: createdPath, error: pathErr } = await supabase
      .from("learning_paths")
      .insert(insertPayload)
      .select()
      .single();

    if (pathErr) {
      if (isMissingSchemaError(pathErr)) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Database schema needs upgrade first. Please run supabase/migration_role_learning_paths.sql in Supabase SQL Editor.",
            details: pathErr.message,
          },
          { status: 400 }
        );
      }
      throw pathErr;
    }

    // Insert ordered phases into roadmap_modules
    const phasesInput: AdminRoadmapPhaseInput[] = Array.isArray(body.phases) ? body.phases : [];
    let createdPhases: any[] = [];
    if (phasesInput.length > 0) {
      const rows = phasesInput
        .filter((ph) => String(ph.title || "").trim().length > 0)
        .map((ph, idx) => ({
          learning_path_id: createdPath.id,
          phase_number: idx + 1,
          title: String(ph.title).trim(),
          description: String(ph.description || "").trim(),
          syllabus_topics: Array.isArray(ph.syllabusTopics)
            ? ph.syllabusTopics.map((t) => String(t).trim()).filter(Boolean)
            : [],
          tech_tools: Array.isArray(ph.techTools)
            ? ph.techTools.map((t) => String(t).trim()).filter(Boolean)
            : [],
          mini_project: String(ph.miniProject || "").trim(),
          estimated_weeks: String(ph.estimatedWeeks || "3 Weeks").trim(),
          display_order: idx + 1,
        }));

      if (rows.length > 0) {
        const { data: modRows, error: modErr } = await supabase
          .from("roadmap_modules")
          .insert(rows)
          .select();
        if (modErr) throw modErr;
        createdPhases = modRows || [];
      }
    }

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: "CREATE_ROLE_ROADMAP",
      targetType: "learning_path",
      targetId: createdPath.id,
      metadata: {
        roleTitle,
        slug: finalSlug,
        phasesCount: createdPhases.length,
      },
    });

    return NextResponse.json({
      success: true,
      roadmap: formatRoadmapRow(
        { ...createdPath, roadmap_modules: createdPhases },
        new Map(),
        new Map()
      ),
    });
  } catch (err: any) {
    console.error("Admin learning-paths POST error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to create role roadmap" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.statusCode });
  }

  try {
    const body = await request.json();
    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    // Batch reorder support (modules or phases)
    if (body.action === "reorder" && Array.isArray(body.orderedIds)) {
      const table =
        body.entityType === "roadmap_module"
          ? "roadmap_modules"
          : body.entityType === "module"
          ? "learning_modules"
          : "learning_paths";
      await Promise.all(
        body.orderedIds.map((itemId: string, index: number) =>
          supabase
            .from(table)
            .update(
              table === "roadmap_modules"
                ? {
                    display_order: index + 1,
                    phase_number: index + 1,
                    updated_at: new Date().toISOString(),
                  }
                : { display_order: index + 1, updated_at: new Date().toISOString() }
            )
            .eq("id", itemId)
        )
      );
      return NextResponse.json({ success: true });
    }

    const { id } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: "ID is required." }, { status: 400 });
    }

    // Legacy single module update
    if (body.entityType === "module") {
      const updates: Record<string, any> = { updated_at: new Date().toISOString() };
      if (body.title !== undefined) updates.title = String(body.title).trim();
      if (body.description !== undefined) updates.description = String(body.description).trim();
      if (body.content !== undefined) updates.content = body.content ? String(body.content).trim() : null;
      if (body.resourceUrl !== undefined) {
        updates.resource_url = body.resourceUrl ? String(body.resourceUrl).trim() : null;
      }
      if (body.estimatedDuration !== undefined) {
        updates.estimated_duration = String(body.estimatedDuration || "45 mins").trim();
      }
      if (body.learningObjectives !== undefined) {
        updates.learning_objectives = sanitizeStringArray(body.learningObjectives);
      }

      const { data: updatedModule, error } = await supabase
        .from("learning_modules")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return NextResponse.json({ success: true, module: updatedModule });
    }

    // Update Role-Based Learning Path + optionally replace/sync ordered phases
    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (body.roleTitle !== undefined || body.title !== undefined) {
      const rt = String(body.roleTitle ?? body.title).trim();
      updates.role_title = rt;
      updates.title = rt;
    }
    if (body.slug !== undefined && String(body.slug).trim()) {
      updates.slug = slugify(String(body.slug));
    }
    if (body.tagline !== undefined) {
      updates.tagline = String(body.tagline).trim();
    }
    if (body.overview !== undefined || body.description !== undefined) {
      const ov = String(body.overview ?? body.description).trim();
      updates.overview = ov;
      if (body.tagline === undefined) updates.description = ov;
    }
    if (body.tagline !== undefined) {
      updates.description = String(body.tagline).trim() || updates.overview;
    }
    if (body.domain !== undefined) updates.domain = String(body.domain).trim();
    if (body.difficultyLevel !== undefined) {
      updates.difficulty_level = normalizeRoadmapDifficulty(body.difficultyLevel);
    }
    if (body.estimatedDuration !== undefined || body.duration !== undefined) {
      const dur = String(body.estimatedDuration ?? body.duration).trim();
      updates.estimated_duration = dur;
      updates.duration = dur;
    }
    if (body.status !== undefined) {
      updates.status = normalizeStatus(body.status);
    }
    if (body.techStack !== undefined) {
      updates.tech_stack = sanitizeTechStack(body.techStack);
    }
    if (body.howToAchieveSteps !== undefined) {
      updates.how_to_achieve_steps = Array.isArray(body.howToAchieveSteps)
        ? body.howToAchieveSteps.map((s: any) => String(s || "").trim()).filter(Boolean)
        : [];
    }

    const { data: updatedPath, error: updateErr } = await supabase
      .from("learning_paths")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (updateErr) {
      if (isMissingSchemaError(updateErr)) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Database schema needs upgrade first. Please run supabase/migration_role_learning_paths.sql in Supabase SQL Editor.",
            details: updateErr.message,
          },
          { status: 400 }
        );
      }
      throw updateErr;
    }

    // Sync phases in roadmap_modules when phases array is provided
    let syncedPhases: any[] = [];
    if (Array.isArray(body.phases)) {
      const { data: existingPhaseRows } = await supabase
        .from("roadmap_modules")
        .select("id")
        .eq("learning_path_id", id);

      const existingIds = new Set((existingPhaseRows || []).map((r: any) => r.id));
      const cleanPhases = (body.phases as AdminRoadmapPhaseInput[]).filter(
        (ph) => String(ph.title || "").trim().length > 0
      );

      const keptIds = new Set<string>();
      const rowsToInsert: any[] = [];
      const updateOps: PromiseLike<any>[] = [];

      cleanPhases.forEach((ph, idx) => {
        const payload = {
          learning_path_id: id,
          phase_number: idx + 1,
          title: String(ph.title).trim(),
          description: String(ph.description || "").trim(),
          syllabus_topics: Array.isArray(ph.syllabusTopics)
            ? ph.syllabusTopics.map((t) => String(t).trim()).filter(Boolean)
            : [],
          tech_tools: Array.isArray(ph.techTools)
            ? ph.techTools.map((t) => String(t).trim()).filter(Boolean)
            : [],
          mini_project: String(ph.miniProject || "").trim(),
          estimated_weeks: String(ph.estimatedWeeks || "3 Weeks").trim(),
          display_order: idx + 1,
          updated_at: new Date().toISOString(),
        };

        if (ph.id && existingIds.has(ph.id)) {
          keptIds.add(ph.id);
          updateOps.push(
            supabase.from("roadmap_modules").update(payload).eq("id", ph.id)
          );
        } else {
          rowsToInsert.push(payload);
        }
      });

      const idsToDelete = Array.from(existingIds).filter((eid) => !keptIds.has(eid));
      if (idsToDelete.length > 0) {
        await supabase.from("roadmap_modules").delete().in("id", idsToDelete);
      }
      if (updateOps.length > 0) {
        await Promise.all(updateOps);
      }
      if (rowsToInsert.length > 0) {
        await supabase.from("roadmap_modules").insert(rowsToInsert);
      }

      const { data: finalMods } = await supabase
        .from("roadmap_modules")
        .select("*")
        .eq("learning_path_id", id)
        .order("display_order", { ascending: true });
      syncedPhases = finalMods || [];
    } else {
      const { data: existingMods } = await supabase
        .from("roadmap_modules")
        .select("*")
        .eq("learning_path_id", id)
        .order("display_order", { ascending: true });
      syncedPhases = existingMods || [];
    }

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: "UPDATE_ROLE_ROADMAP",
      targetType: "learning_path",
      targetId: id,
      metadata: {
        roleTitle: updatedPath.role_title || updatedPath.title,
        status: updatedPath.status,
      },
    });

    return NextResponse.json({
      success: true,
      roadmap: formatRoadmapRow(
        { ...updatedPath, roadmap_modules: syncedPhases },
        new Map(),
        new Map()
      ),
    });
  } catch (err: any) {
    console.error("Admin learning-paths PATCH error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to update role roadmap" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.statusCode });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const entityType = searchParams.get("entityType");

    if (!id) {
      return NextResponse.json({ success: false, error: "ID is required." }, { status: 400 });
    }

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    const table =
      entityType === "roadmap_module"
        ? "roadmap_modules"
        : entityType === "module"
        ? "learning_modules"
        : "learning_paths";

    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) throw error;

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: entityType ? "DELETE_ROADMAP_MODULE" : "DELETE_ROLE_ROADMAP",
      targetType: table,
      targetId: id,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Admin learning-paths DELETE error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to delete item", details: err.message },
      { status: 500 }
    );
  }
}
