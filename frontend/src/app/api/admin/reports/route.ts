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
    const reportType = searchParams.get("type") || "users"; // 'users' | 'assessments'
    const exportFormat = searchParams.get("export"); // 'csv' or null

    const adminDb = getSupabaseAdminClient();
    const supabase = adminDb || (await createSupabaseServerClient());

    if (reportType === "users") {
      const [profilesRes, sessionsRes] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("sessions").select("user_id"),
      ]);

      const sessionCounts = new Map<string, number>();
      (sessionsRes.data || []).forEach((s) => {
        sessionCounts.set(s.user_id, (sessionCounts.get(s.user_id) || 0) + 1);
      });

      const usersData = (profilesRes.data || []).map((p) => ({
        id: p.id,
        name: p.full_name || "Unnamed Candidate",
        role: p.role || "user",
        targetRole: p.target_role || "General Candidate",
        interviews: sessionCounts.get(p.id) || 0,
        createdAt: p.created_at || new Date().toISOString(),
      }));

      if (exportFormat === "csv") {
        const header = "ID,Name,Role,Target Role,Mock Interviews,Created At\n";
        const rows = usersData
          .map((u) =>
            [u.id, u.name, u.role, u.targetRole, u.interviews, u.createdAt]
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

    return NextResponse.json(
      { error: `Unsupported report type: ${reportType}` },
      { status: 400 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to generate report", details: err.message },
      { status: 500 }
    );
  }
}
