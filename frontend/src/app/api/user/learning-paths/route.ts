import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { listStudentRoleRoadmaps } from "@/lib/role-roadmaps-service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please log in." },
        { status: 401 }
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

    const { migrationRequired, roadmaps } = await listStudentRoleRoadmaps(supabase, user.id);

    return NextResponse.json({
      success: true,
      migrationRequired,
      roadmaps,
      user: {
        id: user.id,
        fullName: user.fullName,
        targetRole: user.targetRole,
      },
    });
  } catch (err) {
    console.error("GET /api/user/learning-paths error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load role learning paths." },
      { status: 500 }
    );
  }
}
