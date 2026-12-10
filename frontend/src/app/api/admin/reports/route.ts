import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser, getSupabaseAdminClient } from "@/lib/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

function csvCell(val: unknown): string {
  const s = String(val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.statusCode });
  }

  try {
    const { searchParams } = new URL(request.url);
    const reportType = searchParams.get("type") || "users"; // 'users' | 'programs' | 'learning' | 'assessments'
    const exportFormat = searchParams.get("export"); // 'csv' or null

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    if (reportType === "users") {
      const [profilesRes, enrollmentsRes, sessionsRes] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("program_enrollments").select("user_id"),
        supabase.from("sessions").select("user_id"),
      ]);

      const enrollCounts = new Map<string, number>();
      (enrollmentsRes.data || []).forEach((e) => {
        enrollCounts.set(e.user_id, (enrollCounts.get(e.user_id) || 0) + 1);
      });
      const sessionCounts = new Map<string, number>();
      (sessionsRes.data || []).forEach((s) => {
        sessionCounts.set(s.user_id, (sessionCounts.get(s.user_id) || 0) + 1);
      });

      const usersData = (profilesRes.data || []).map((p) => ({
        id: p.id,
        name: p.full_name || "Unnamed Candidate",
        role: p.role || "user",
        targetRole: p.target_role || "General Candidate",
        enrollments: enrollCounts.get(p.id) || 0,
        interviews: sessionCounts.get(p.id) || 0,
        createdAt: p.created_at || new Date().toISOString(),
      }));

      if (exportFormat === "csv") {
        const header = "ID,Name,Role,Target Role,Enrolled Programmes,Mock Interviews,Created At\n";
        const rows = usersData
          .map((u) =>
            [u.id, u.name, u.role, u.targetRole, u.enrollments, u.interviews, u.createdAt]
              .map(csvCell)
              .join(",")
          )
          .join("\n");

        return new NextResponse(header + rows, {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="preppilot_users_report.csv"',
          },
        });
      }

      return NextResponse.json({
        success: true,
        reportType,
        generatedAt: new Date().toISOString(),
        summary: {
          total: usersData.length,
          usersCount: usersData.filter((u) => u.role === "user").length,
          adminsCount: usersData.filter((u) => u.role === "admin").length,
        },
        data: usersData,
      });
    }

    if (reportType === "assessments") {
      const { data: sessions } = await supabase
        .from("sessions")
        .select("*, profiles(full_name)")
        .order("created_at", { ascending: false });

      const assessmentsData = (sessions || []).map((s) => ({
        id: s.id,
        candidate: s.profiles?.full_name || "Candidate",
        role: s.role,
        domain: s.domain || "General",
        status: s.status,
        score: s.overall_score != null ? Number(s.overall_score) : null,
        createdAt: s.created_at,
      }));

      if (exportFormat === "csv") {
        const header = "Session ID,Candidate,Role,Domain,Status,Score,Created At\n";
        const rows = assessmentsData
          .map((a) =>
            [a.id, a.candidate, a.role, a.domain, a.status, a.score ?? "", a.createdAt]
              .map(csvCell)
              .join(",")
          )
          .join("\n");

        return new NextResponse(header + rows, {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="preppilot_assessments_report.csv"',
          },
        });
      }

      const scored = assessmentsData.filter((a) => a.score != null);
      return NextResponse.json({
        success: true,
        reportType,
        generatedAt: new Date().toISOString(),
        summary: {
          total: assessmentsData.length,
          completed: assessmentsData.filter((a) => a.status === "completed").length,
          avgScore:
            scored.length > 0
              ? Math.round(scored.reduce((sum, a) => sum + (a.score || 0), 0) / scored.length)
              : 0,
        },
        data: assessmentsData,
      });
    }

    if (reportType === "programs") {
      const [programsRes, enrollmentsRes, pathsRes] = await Promise.all([
        supabase.from("programs").select("*").order("created_at", { ascending: false }),
        supabase.from("program_enrollments").select("program_id"),
        supabase.from("learning_paths").select("id, program_id"),
      ]);

      const enrCount = new Map<string, number>();
      (enrollmentsRes.data || []).forEach((e) => {
        enrCount.set(e.program_id, (enrCount.get(e.program_id) || 0) + 1);
      });
      const pathCount = new Map<string, number>();
      (pathsRes.data || []).forEach((lp) => {
        pathCount.set(lp.program_id, (pathCount.get(lp.program_id) || 0) + 1);
      });

      const programsData = (programsRes.data || []).map((p) => ({
        id: p.id,
        title: p.title,
        domain: p.domain || "General",
        difficultyLevel: p.difficulty_level || "Beginner",
        status: p.status || "active",
        learningPaths: pathCount.get(p.id) || 0,
        enrolledStudents: enrCount.get(p.id) || 0,
      }));

      if (exportFormat === "csv") {
        const header =
          "Program ID,Title,Domain,Difficulty,Status,Learning Paths,Enrolled Students\n";
        const rows = programsData
          .map((p) =>
            [
              p.id,
              p.title,
              p.domain,
              p.difficultyLevel,
              p.status,
              p.learningPaths,
              p.enrolledStudents,
            ]
              .map(csvCell)
              .join(",")
          )
          .join("\n");

        return new NextResponse(header + rows, {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="preppilot_programs_report.csv"',
          },
        });
      }

      return NextResponse.json({
        success: true,
        reportType,
        generatedAt: new Date().toISOString(),
        summary: {
          total: programsData.length,
          active: programsData.filter((p) => p.status === "active").length,
          totalEnrollments: (enrollmentsRes.data || []).length,
        },
        data: programsData,
      });
    }

    // Real Learning Path Progression Report
    const [pathsRes, modulesRes, progressRes, programsRes] = await Promise.all([
      supabase
        .from("learning_paths")
        .select("id, title, program_id, domain, difficulty_level, status")
        .order("display_order", { ascending: true }),
      supabase.from("learning_modules").select("id, learning_path_id"),
      supabase.from("module_progress").select("module_id, status"),
      supabase.from("programs").select("id, title"),
    ]);

    const progTitleMap = new Map((programsRes.data || []).map((p) => [p.id, p.title]));
    const modsByPath = new Map<string, string[]>();
    (modulesRes.data || []).forEach((m) => {
      const list = modsByPath.get(m.learning_path_id) || [];
      list.push(m.id);
      modsByPath.set(m.learning_path_id, list);
    });
    const completedModCounts = new Map<string, number>();
    (progressRes.data || []).forEach((mp) => {
      if (mp.status === "completed") {
        completedModCounts.set(mp.module_id, (completedModCounts.get(mp.module_id) || 0) + 1);
      }
    });

    const learningData = (pathsRes.data || []).map((lp) => {
      const modIds = modsByPath.get(lp.id) || [];
      const totalCompletions = modIds.reduce(
        (sum, id) => sum + (completedModCounts.get(id) || 0),
        0
      );
      return {
        id: lp.id,
        title: lp.title,
        programme: progTitleMap.get(lp.program_id) || "Unassigned",
        domain: lp.domain || "General",
        difficultyLevel: lp.difficulty_level || "Intermediate",
        status: lp.status || "active",
        modulesCount: modIds.length,
        moduleCompletions: totalCompletions,
      };
    });

    if (exportFormat === "csv") {
      const header =
        "Path ID,Learning Path,Programme,Domain,Difficulty,Status,Modules,Completed Module Events\n";
      const rows = learningData
        .map((l) =>
          [
            l.id,
            l.title,
            l.programme,
            l.domain,
            l.difficultyLevel,
            l.status,
            l.modulesCount,
            l.moduleCompletions,
          ]
            .map(csvCell)
            .join(",")
        )
        .join("\n");

      return new NextResponse(header + rows, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="preppilot_learning_paths_report.csv"',
        },
      });
    }

    return NextResponse.json({
      success: true,
      reportType: "learning",
      generatedAt: new Date().toISOString(),
      summary: {
        totalPaths: learningData.length,
        totalModules: (modulesRes.data || []).length,
        completedModuleEvents: (progressRes.data || []).filter((p) => p.status === "completed")
          .length,
      },
      data: learningData,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to generate report", details: err.message },
      { status: 500 }
    );
  }
}
