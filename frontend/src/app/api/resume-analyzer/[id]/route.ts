import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthenticated. Please log in to delete a resume analysis." },
        { status: 401 }
      );
    }

    const id = params?.id?.trim();
    if (!id || !UUID_REGEX.test(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid analysis ID." },
        { status: 400 }
      );
    }

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Database client is not configured." },
        { status: 500 }
      );
    }

    // Check record ownership first so unauthorized attempts return 403/404 clearly
    const { data: existing, error: fetchErr } = await supabase
      .from("resume_analyses")
      .select("id, user_id")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) {
      throw fetchErr;
    }

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Resume analysis record not found." },
        { status: 404 }
      );
    }

    if (existing.user_id !== user.id) {
      return NextResponse.json(
        { success: false, error: "Forbidden. You can only delete your own resume analyses." },
        { status: 403 }
      );
    }

    const { error: deleteErr } = await supabase
      .from("resume_analyses")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (deleteErr) {
      throw deleteErr;
    }

    return NextResponse.json({
      success: true,
      message: "Resume analysis deleted successfully.",
      deletedId: id,
    });
  } catch (err: any) {
    console.error("Resume analyzer DELETE error:", err);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete resume analysis.",
        details: err?.message || String(err),
      },
      { status: 500 }
    );
  }
}
