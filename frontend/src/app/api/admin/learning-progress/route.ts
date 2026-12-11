import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser, getSupabaseAdminClient, logAdminAuditAction } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

function capitalizeName(name?: string | null): string {
  const cleaned = (name || "").trim();
  if (!cleaned) return "Learner";
  return cleaned
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.statusCode });
  }

  try {
    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    const [profilesRes, programsRes, enrollmentsRes, moduleProgressRes, sessionsRes] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, target_role, role, created_at")
          .neq("role", "admin")
          .order("created_at", { ascending: false }),
        supabase
          .from("programs")
          .select("id, title, domain, learning_paths(id, title, learning_modules(id, title, estimated_duration, display_order))")
          .eq("status", "active"),
        supabase
          .from("program_enrollments")
          .select("id, user_id, program_id, progress, status, created_at"),
        supabase
          .from("module_progress")
          .select("id, user_id, module_id, status, completion_date, updated_at"),
        supabase
          .from("sessions")
          .select("user_id, created_at, completed_at")
          .order("created_at", { ascending: false }),
      ]);

    const profiles = profilesRes.data || [];
    const programs = programsRes.data || [];
    const enrollments = enrollmentsRes.data || [];
    const moduleProgressRows = moduleProgressRes.data || [];
    const sessions = sessionsRes.data || [];

    // Build flat lookup of all modules -> path -> program
    const moduleLookup = new Map<
      string,
      { moduleId: string; moduleTitle: string; pathTitle: string; programId: string; programTitle: string }
    >();
    const totalCurriculumModules = programs.reduce((sum: number, p: any) => {
      const paths = Array.isArray(p.learning_paths) ? p.learning_paths : [];
      return (
        sum +
        paths.reduce((pSum: number, lp: any) => {
          const mods = Array.isArray(lp.learning_modules) ? lp.learning_modules : [];
          mods.forEach((m: any) => {
            moduleLookup.set(m.id, {
              moduleId: m.id,
              moduleTitle: m.title,
              pathTitle: lp.title,
              programId: p.id,
              programTitle: p.title,
            });
          });
          return pSum + mods.length;
        }, 0)
      );
    }, 0);

    const programTitleMap = new Map(programs.map((p: any) => [p.id, p.title]));

    const learners = profiles.map((p: any) => {
      const userEnrollments = enrollments.filter((e: any) => e.user_id === p.id);
      const userProgress = moduleProgressRows.filter((mp: any) => mp.user_id === p.id);
      const completedModules = userProgress.filter((mp: any) => mp.status === "completed");

      const enrolledCourses = userEnrollments.map((e: any) => ({
        programId: e.program_id,
        title: programTitleMap.get(e.program_id) || "PrepPilot Course",
        progress: Math.round(Number(e.progress || 0)),
        status: e.status || "enrolled",
      }));

      // Calculate total topics across enrolled courses (or full catalog if none enrolled yet)
      const enrolledModuleCount = programs
        .filter((prog: any) => userEnrollments.some((e: any) => e.program_id === prog.id))
        .reduce((sum: number, prog: any) => {
          const paths = Array.isArray(prog.learning_paths) ? prog.learning_paths : [];
          return (
            sum +
            paths.reduce(
              (pSum: number, lp: any) =>
                pSum + (Array.isArray(lp.learning_modules) ? lp.learning_modules.length : 0),
              0
            )
          );
        }, 0);

      const denominator = enrolledModuleCount > 0 ? enrolledModuleCount : totalCurriculumModules;
      const overallProgress =
        denominator > 0
          ? Math.min(100, Math.round((completedModules.length / denominator) * 100))
          : 0;

      // Determine latest activity timestamp
      const candidateDates: string[] = [p.created_at];
      userEnrollments.forEach((e: any) => e.created_at && candidateDates.push(e.created_at));
      userProgress.forEach((mp: any) => {
        if (mp.completion_date) candidateDates.push(mp.completion_date);
        else if (mp.updated_at) candidateDates.push(mp.updated_at);
      });
      sessions
        .filter((s: any) => s.user_id === p.id)
        .forEach((s: any) => candidateDates.push(s.completed_at || s.created_at));

      const latestMs = Math.max(
        ...candidateDates.map((d) => new Date(d).getTime()).filter((t) => !Number.isNaN(t))
      );

      const completedDetails = completedModules.map((mp: any) => {
        const info = moduleLookup.get(mp.module_id);
        return {
          moduleId: mp.module_id,
          moduleTitle: info?.moduleTitle || "Curriculum Topic",
          pathTitle: info?.pathTitle || "Roadmap",
          programId: info?.programId || "",
          programTitle: info?.programTitle || "PrepPilot Course",
          completedAt: mp.completion_date || mp.updated_at || null,
        };
      });

      return {
        userId: p.id,
        fullName: capitalizeName(p.full_name),
        targetRole: p.target_role || "General Track",
        enrolledCourses,
        enrolledCount: enrolledCourses.length,
        completedTopicsCount: completedModules.length,
        totalTopicsCount: denominator,
        overallProgress,
        lastActive: new Date(latestMs).toISOString(),
        completedDetails,
      };
    });

    return NextResponse.json({
      success: true,
      learners,
      totalCurriculumModules,
    });
  } catch (err: any) {
    console.error("Admin learning-progress GET error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load learner progress", details: err.message },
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
    const { action, userId, moduleId } = body;

    if (!userId || !action) {
      return NextResponse.json(
        { success: false, error: "userId and action are required." },
        { status: 400 }
      );
    }

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    if (action === "reset_student") {
      await supabase.from("module_progress").delete().eq("user_id", userId);
      await supabase
        .from("program_enrollments")
        .update({ progress: 0, status: "enrolled" })
        .eq("user_id", userId);

      await logAdminAuditAction({
        adminUserId: auth.user!.id,
        action: "RESET_LEARNER_PROGRESS",
        targetType: "profile",
        targetId: userId,
      });

      return NextResponse.json({ success: true, message: "Learner progress reset." });
    }

    if (!moduleId) {
      return NextResponse.json(
        { success: false, error: "moduleId is required for module action." },
        { status: 400 }
      );
    }

    if (action === "reset_module") {
      await supabase
        .from("module_progress")
        .delete()
        .eq("user_id", userId)
        .eq("module_id", moduleId);
    } else if (action === "verify_module") {
      const now = new Date().toISOString();
      await supabase.from("module_progress").upsert(
        {
          user_id: userId,
          module_id: moduleId,
          status: "completed",
          completion_date: now,
          updated_at: now,
        },
        { onConflict: "user_id,module_id" }
      );
    }

    // Recalculate parent program enrollment progress if module belongs to a program
    const { data: modRow } = await supabase
      .from("learning_modules")
      .select("learning_path_id, learning_paths(program_id)")
      .eq("id", moduleId)
      .maybeSingle();

    const programId = (modRow?.learning_paths as any)?.program_id;
    if (programId) {
      const { data: progPaths } = await supabase
        .from("learning_paths")
        .select("learning_modules(id)")
        .eq("program_id", programId);

      const allModIds: string[] = [];
      (progPaths || []).forEach((lp: any) => {
        if (Array.isArray(lp.learning_modules)) {
          lp.learning_modules.forEach((m: any) => allModIds.push(m.id));
        }
      });

      if (allModIds.length > 0) {
        const { count: doneCount } = await supabase
          .from("module_progress")
          .select("*", { count: "exact", head: true })
          .eq("user_id", userId)
          .eq("status", "completed")
          .in("module_id", allModIds);

        const pct = Math.round(((doneCount || 0) / allModIds.length) * 100);
        const st = pct === 100 ? "completed" : pct > 0 ? "in_progress" : "enrolled";
        await supabase
          .from("program_enrollments")
          .update({ progress: pct, status: st })
          .eq("user_id", userId)
          .eq("program_id", programId);
      }
    }

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: action === "verify_module" ? "VERIFY_MODULE_PROGRESS" : "RESET_MODULE_PROGRESS",
      targetType: "module_progress",
      targetId: moduleId,
      metadata: { userId },
    });

    return NextResponse.json({
      success: true,
      message: action === "verify_module" ? "Module verified as completed." : "Module progress reset.",
    });
  } catch (err: any) {
    console.error("Admin learning-progress POST error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to update learner progress", details: err.message },
      { status: 500 }
    );
  }
}
