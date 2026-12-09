import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-session";
import { getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { storage } from "@/lib/storage";

export const dynamic = "force-dynamic";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthenticated. Please log in to view your resume analysis history." },
        { status: 401 }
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

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();

    // 1. Single analysis detail lookup scoped strictly to user.id
    if (id) {
      if (!UUID_REGEX.test(id)) {
        return NextResponse.json(
          { success: false, error: "Invalid analysis ID format." },
          { status: 400 }
        );
      }

      const { data: analysis, error } = await supabase
        .from("resume_analyses")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (!analysis) {
        return NextResponse.json(
          { success: false, error: "Resume analysis not found." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        analysis,
      });
    }

    // 2. Summary history list scoped strictly to user.id ordered by created_at DESC
    const { data: rows, error: listErr } = await supabase
      .from("resume_analyses")
      .select(
        "id, user_id, file_name, target_role, job_description, ats_score, score_breakdown, created_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30);

    if (listErr) {
      throw listErr;
    }

    const history = (rows || []).map((row: any) => ({
      id: row.id,
      file_name: row.file_name,
      target_role: row.target_role,
      has_job_description: Boolean(row.job_description && row.job_description.trim().length > 0),
      ats_score: row.ats_score,
      score_breakdown: row.score_breakdown,
      created_at: row.created_at,
    }));

    // Check read-only availability of previously uploaded resume from profiles
    let existingResume = {
      available: false,
      charCount: 0,
      preview: null as string | null,
    };

    try {
      const profile = await storage.getProfile(user.id);
      const text = profile?.resume_text?.trim() || "";
      if (text.length >= 80) {
        existingResume = {
          available: true,
          charCount: text.length,
          preview: text.slice(0, 220) + (text.length > 220 ? "..." : ""),
        };
      }
    } catch {
      // Non-fatal if profile lookup fails
    }

    return NextResponse.json({
      success: true,
      history,
      totalCount: history.length,
      existingResume,
    });
  } catch (err: any) {
    console.error("Resume analyzer history GET error:", err);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch resume analysis history.",
        details: err?.message || String(err),
      },
      { status: 500 }
    );
  }
}
