import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser, getSupabaseAdminClient, logAdminAuditAction } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

function normalizeDifficulty(val?: string): string {
  const lower = (val || "Intermediate").toLowerCase().trim();
  if (lower === "beginner" || lower === "foundational") return "Foundational";
  if (lower === "advanced") return "Advanced";
  if (lower === "all" || lower === "all levels") return "All Levels";
  return "Intermediate";
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.statusCode });
  }

  try {
    const body = await request.json();
    const entityType: "path" | "module" = body.entityType === "module" ? "module" : "path";

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    if (entityType === "path") {
      const { programId, title, description, domain, difficultyLevel, duration } = body;
      if (!programId || !title?.trim()) {
        return NextResponse.json(
          { success: false, error: "programId and path title are required." },
          { status: 400 }
        );
      }

      const { data: existingPaths } = await supabase
        .from("learning_paths")
        .select("display_order")
        .eq("program_id", programId);

      const nextOrder =
        Math.max(0, ...(existingPaths || []).map((p: any) => p.display_order ?? 0)) + 1;

      const { data: createdPath, error } = await supabase
        .from("learning_paths")
        .insert({
          program_id: programId,
          title: String(title).trim(),
          description: String(description || "").trim(),
          domain: String(domain || "Engineering").trim(),
          difficulty_level: normalizeDifficulty(difficultyLevel),
          duration: String(duration || "3 Weeks").trim(),
          status: "active",
          display_order: nextOrder,
        })
        .select()
        .single();

      if (error) throw error;

      await logAdminAuditAction({
        adminUserId: auth.user!.id,
        action: "CREATE_LEARNING_PATH",
        targetType: "learning_path",
        targetId: createdPath.id,
        metadata: { programId, title: createdPath.title },
      });

      return NextResponse.json({ success: true, path: createdPath });
    }

    // Create Module / Topic inside a learning path
    const {
      learningPathId,
      title,
      description,
      content,
      resourceUrl,
      estimatedDuration,
      learningObjectives,
    } = body;

    if (!learningPathId || !title?.trim()) {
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

    const cleanObjectives = Array.isArray(learningObjectives)
      ? learningObjectives.map((s: any) => String(s).trim()).filter(Boolean)
      : typeof learningObjectives === "string"
      ? learningObjectives
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const { data: createdModule, error } = await supabase
      .from("learning_modules")
      .insert({
        learning_path_id: learningPathId,
        title: String(title).trim(),
        description: String(description || "").trim(),
        content: content ? String(content).trim() : null,
        resource_url: resourceUrl ? String(resourceUrl).trim() : null,
        estimated_duration: String(estimatedDuration || "45 mins").trim(),
        learning_objectives: cleanObjectives,
        display_order: nextOrder,
      })
      .select()
      .single();

    if (error) throw error;

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: "CREATE_LEARNING_MODULE",
      targetType: "learning_module",
      targetId: createdModule.id,
      metadata: { learningPathId, title: createdModule.title },
    });

    return NextResponse.json({ success: true, module: createdModule });
  } catch (err: any) {
    console.error("Admin learning-paths POST error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to create syllabus item", details: err.message },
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
    const entityType: "path" | "module" = body.entityType === "module" ? "module" : "path";

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    // Batch reorder support
    if (body.action === "reorder" && Array.isArray(body.orderedIds)) {
      const table = entityType === "module" ? "learning_modules" : "learning_paths";
      await Promise.all(
        body.orderedIds.map((itemId: string, index: number) =>
          supabase
            .from(table)
            .update({ display_order: index + 1, updated_at: new Date().toISOString() })
            .eq("id", itemId)
        )
      );
      return NextResponse.json({ success: true });
    }

    const { id } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: "ID is required." }, { status: 400 });
    }

    if (entityType === "path") {
      const updates: Record<string, any> = { updated_at: new Date().toISOString() };
      if (body.title !== undefined) updates.title = String(body.title).trim();
      if (body.description !== undefined) updates.description = String(body.description).trim();
      if (body.duration !== undefined) updates.duration = String(body.duration).trim();
      if (body.difficultyLevel !== undefined) {
        updates.difficulty_level = normalizeDifficulty(body.difficultyLevel);
      }

      const { data: updatedPath, error } = await supabase
        .from("learning_paths")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return NextResponse.json({ success: true, path: updatedPath });
    }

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
      updates.learning_objectives = Array.isArray(body.learningObjectives)
        ? body.learningObjectives.map((s: any) => String(s).trim()).filter(Boolean)
        : String(body.learningObjectives || "")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);
    }

    const { data: updatedModule, error } = await supabase
      .from("learning_modules")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;

    return NextResponse.json({ success: true, module: updatedModule });
  } catch (err: any) {
    console.error("Admin learning-paths PATCH error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to update syllabus item", details: err.message },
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
    const entityType = searchParams.get("entityType") === "module" ? "module" : "path";

    if (!id) {
      return NextResponse.json({ success: false, error: "ID is required." }, { status: 400 });
    }

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    const table = entityType === "module" ? "learning_modules" : "learning_paths";
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) throw error;

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: entityType === "module" ? "DELETE_LEARNING_MODULE" : "DELETE_LEARNING_PATH",
      targetType: table,
      targetId: id,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Admin learning-paths DELETE error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to delete syllabus item", details: err.message },
      { status: 500 }
    );
  }
}
