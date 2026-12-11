import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser, getSupabaseAdminClient, logAdminAuditAction } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

function normalizeDifficulty(val?: string): string {
  if (!val) return "Intermediate";
  const lower = val.toLowerCase().trim();
  if (lower === "beginner" || lower === "foundational") return "Foundational";
  if (lower === "advanced") return "Advanced";
  if (lower === "all" || lower === "all levels" || lower === "all-levels") return "All Levels";
  return "Intermediate";
}

function normalizeStatus(val?: string): "active" | "inactive" | "draft" {
  const lower = (val || "active").toLowerCase().trim();
  if (lower === "inactive") return "inactive";
  if (lower === "draft") return "draft";
  return "active";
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
    const search = searchParams.get("search")?.toLowerCase().trim();
    const status = searchParams.get("status");

    let query = supabase
      .from("programs")
      .select("*, learning_paths(*, learning_modules(*))")
      .order("created_at", { ascending: false });

    if (status && status !== "all") {
      query = query.eq("status", status.toLowerCase());
    }

    const { data: dbPrograms, error } = await query;
    if (error) throw error;

    const { data: enrollments } = await supabase
      .from("program_enrollments")
      .select("program_id, status, progress");

    const enrollmentStats: Record<
      string,
      { count: number; completed: number; totalProgress: number }
    > = {};
    (enrollments || []).forEach((e: any) => {
      if (!enrollmentStats[e.program_id]) {
        enrollmentStats[e.program_id] = { count: 0, completed: 0, totalProgress: 0 };
      }
      enrollmentStats[e.program_id].count += 1;
      enrollmentStats[e.program_id].totalProgress += Number(e.progress || 0);
      if (e.status === "completed") {
        enrollmentStats[e.program_id].completed += 1;
      }
    });

    let formatted = (dbPrograms || []).map((p: any) => {
      const enr = enrollmentStats[p.id] || { count: 0, completed: 0, totalProgress: 0 };
      const avgCompletion = enr.count > 0 ? Math.round(enr.totalProgress / enr.count) : 0;

      const sortedPaths = (Array.isArray(p.learning_paths) ? p.learning_paths : [])
        .sort((a: any, b: any) => (a.display_order ?? 0) - (b.display_order ?? 0))
        .map((lp: any) => {
          const sortedModules = (Array.isArray(lp.learning_modules) ? lp.learning_modules : [])
            .sort((a: any, b: any) => (a.display_order ?? 0) - (b.display_order ?? 0))
            .map((m: any) => ({
              id: m.id,
              learningPathId: m.learning_path_id,
              title: m.title,
              description: m.description || "",
              content: m.content || "",
              resourceUrl: m.resource_url || "",
              estimatedDuration: m.estimated_duration || "45 mins",
              learningObjectives: Array.isArray(m.learning_objectives) ? m.learning_objectives : [],
              displayOrder: m.display_order ?? 0,
            }));

          return {
            id: lp.id,
            programId: lp.program_id,
            title: lp.title,
            description: lp.description || "",
            domain: lp.domain || p.domain || "General",
            difficultyLevel: lp.difficulty_level || "Intermediate",
            duration: lp.duration || "4 Weeks",
            status: lp.status || "active",
            displayOrder: lp.display_order ?? 0,
            modules: sortedModules,
          };
        });

      const totalModulesCount = sortedPaths.reduce(
        (sum: number, lp: any) => sum + lp.modules.length,
        0
      );

      return {
        id: p.id,
        title: p.title,
        description: p.description || "",
        domain: p.domain || p.category || "General",
        category: p.category || p.domain || "General",
        difficultyLevel: normalizeDifficulty(p.difficulty_level),
        duration: p.duration || "6 Weeks",
        thumbnailUrl: p.thumbnail_url || null,
        status: p.status || "active",
        createdAt: p.created_at,
        enrollmentsCount: enr.count,
        completedCount: enr.completed,
        avgCompletionRate: avgCompletion,
        pathsCount: sortedPaths.length,
        totalModulesCount,
        learningPaths: sortedPaths,
      };
    });

    if (search) {
      formatted = formatted.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search) ||
          p.domain.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({ success: true, programs: formatted });
  } catch (err: any) {
    console.error("Admin programs GET error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch programs", details: err.message },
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
    const {
      title,
      description,
      domain,
      category,
      difficultyLevel,
      duration,
      status,
      initialPathTitle,
      initialModules,
    } = body;

    if (!title || String(title).trim().length < 3) {
      return NextResponse.json(
        { success: false, error: "Course title must be at least 3 characters." },
        { status: 400 }
      );
    }

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    const resolvedDomain = String(domain || category || "Full-Stack Engineering").trim();
    const { data: created, error } = await supabase
      .from("programs")
      .insert({
        title: String(title).trim(),
        description: String(description || "").trim(),
        domain: resolvedDomain,
        category: String(category || resolvedDomain).trim(),
        difficulty_level: normalizeDifficulty(difficultyLevel),
        duration: String(duration || "6 Weeks").trim(),
        status: normalizeStatus(status),
      })
      .select()
      .single();

    if (error) throw error;

    // Optionally seed an initial syllabus path and modules on creation
    if (initialPathTitle && String(initialPathTitle).trim()) {
      const { data: pathRow } = await supabase
        .from("learning_paths")
        .insert({
          program_id: created.id,
          title: String(initialPathTitle).trim(),
          description: `Core roadmap for ${created.title}`,
          domain: resolvedDomain,
          difficulty_level: normalizeDifficulty(difficultyLevel),
          duration: "3 Weeks",
          status: "active",
          display_order: 1,
        })
        .select()
        .single();

      if (pathRow && Array.isArray(initialModules) && initialModules.length > 0) {
        const modRows = initialModules
          .filter((m: any) => m?.title && String(m.title).trim())
          .map((m: any, idx: number) => ({
            learning_path_id: pathRow.id,
            title: String(m.title).trim(),
            description: String(m.description || "").trim(),
            estimated_duration: String(m.estimatedDuration || "45 mins").trim(),
            display_order: idx + 1,
            learning_objectives: Array.isArray(m.learningObjectives) ? m.learningObjectives : [],
          }));
        if (modRows.length > 0) {
          await supabase.from("learning_modules").insert(modRows);
        }
      }
    }

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: "CREATE_CURATED_COURSE",
      targetType: "program",
      targetId: created.id,
      metadata: { title: created.title, domain: resolvedDomain },
    });

    return NextResponse.json({ success: true, program: created });
  } catch (err: any) {
    console.error("Admin programs POST error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to create course", details: err.message },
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
    const { id, title, description, domain, category, difficultyLevel, duration, status } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Course ID is required." }, { status: 400 });
    }

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (title !== undefined) updates.title = String(title).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (domain !== undefined) updates.domain = String(domain).trim();
    if (category !== undefined) updates.category = String(category).trim();
    if (difficultyLevel !== undefined) updates.difficulty_level = normalizeDifficulty(difficultyLevel);
    if (duration !== undefined) updates.duration = String(duration).trim();
    if (status !== undefined) updates.status = normalizeStatus(status);

    const { data: updated, error } = await supabase
      .from("programs")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: "UPDATE_CURATED_COURSE",
      targetType: "program",
      targetId: id,
      metadata: updates,
    });

    return NextResponse.json({ success: true, program: updated });
  } catch (err: any) {
    console.error("Admin programs PATCH error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to update course", details: err.message },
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
    if (!id) {
      return NextResponse.json({ success: false, error: "Course ID is required." }, { status: 400 });
    }

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    const { error } = await supabase.from("programs").delete().eq("id", id);
    if (error) throw error;

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: "DELETE_CURATED_COURSE",
      targetType: "program",
      targetId: id,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Admin programs DELETE error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to delete course", details: err.message },
      { status: 500 }
    );
  }
}
