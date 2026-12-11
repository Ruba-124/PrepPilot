import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { getStudentRoleRoadmapBySlug } from "@/lib/role-roadmaps-service";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { slug } = await context.params;
    const decodedSlug = decodeURIComponent(slug || "").trim();
    if (!decodedSlug) {
      return NextResponse.json(
        { success: false, error: "Roadmap slug is required." },
        { status: 400 }
      );
    }

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Database client unavailable." },
        { status: 500 }
      );
    }

    const { migrationRequired, roadmap } = await getStudentRoleRoadmapBySlug(
      supabase,
      user.id,
      decodedSlug
    );

    if (!roadmap) {
      return NextResponse.json(
        { success: false, error: "Role roadmap not found or inactive." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      migrationRequired,
      roadmap,
    });
  } catch (err) {
    console.error("GET /api/user/learning-paths/[slug] error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load role roadmap detail." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { slug } = await context.params;
    const decodedSlug = decodeURIComponent(slug || "").trim();
    const body = await request.json().catch(() => ({}));
    const moduleId = typeof body?.moduleId === "string" ? body.moduleId.trim() : "";
    const isCompleted = body?.isCompleted !== false;

    if (!decodedSlug || !moduleId) {
      return NextResponse.json(
        { success: false, error: "Roadmap slug and moduleId are required." },
        { status: 400 }
      );
    }

    if (moduleId.startsWith("preview-")) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Run supabase/migration_role_learning_paths.sql in Supabase SQL Editor first to save phase progress.",
        },
        { status: 400 }
      );
    }

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Database client unavailable." },
        { status: 500 }
      );
    }

    // Verify active roadmap + phase belong together
    const { data: pathRow, error: pathErr } = await supabase
      .from("learning_paths")
      .select("id, status")
      .eq("slug", decodedSlug)
      .eq("status", "active")
      .maybeSingle();

    if (pathErr || !pathRow) {
      return NextResponse.json(
        { success: false, error: "Active role roadmap not found." },
        { status: 404 }
      );
    }

    const { data: phaseRow, error: phaseErr } = await supabase
      .from("roadmap_modules")
      .select("id, learning_path_id")
      .eq("id", moduleId)
      .eq("learning_path_id", pathRow.id)
      .maybeSingle();

    if (phaseErr || !phaseRow) {
      return NextResponse.json(
        { success: false, error: "Syllabus phase does not belong to this roadmap." },
        { status: 404 }
      );
    }

    const nowIso = new Date().toISOString();
    const { error: upsertErr } = await supabase.from("student_roadmap_progress").upsert(
      {
        user_id: user.id,
        learning_path_id: pathRow.id,
        module_id: moduleId,
        is_completed: isCompleted,
        completed_at: isCompleted ? nowIso : null,
        updated_at: nowIso,
      },
      { onConflict: "user_id,module_id" }
    );

    if (upsertErr) {
      return NextResponse.json(
        { success: false, error: upsertErr.message || "Failed to update phase progress." },
        { status: 400 }
      );
    }

    const { roadmap } = await getStudentRoleRoadmapBySlug(supabase, user.id, decodedSlug);

    return NextResponse.json({
      success: true,
      moduleId,
      isCompleted,
      roadmap,
    });
  } catch (err) {
    console.error("POST /api/user/learning-paths/[slug] error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to save phase completion." },
      { status: 500 }
    );
  }
}
