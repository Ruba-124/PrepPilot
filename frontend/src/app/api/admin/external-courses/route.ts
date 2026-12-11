import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser, logAdminAuditAction } from "@/lib/admin-auth";
import {
  deleteManagedExternalCourse,
  listManagedExternalCourses,
  upsertManagedExternalCourse,
  type ManagedExternalCourse,
} from "@/lib/external-courses-store";
import type { ExternalCategory, ExternalCourseResource } from "@/lib/external-courses";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.statusCode });
  }

  try {
    const courses = await listManagedExternalCourses();
    return NextResponse.json({ success: true, courses });
  } catch (err: any) {
    console.error("Admin external-courses GET error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to fetch external courses", details: err.message },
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
    const title = String(body.title || "").trim();
    const url = String(body.url || "").trim();
    if (title.length < 3 || !url.startsWith("http")) {
      return NextResponse.json(
        { success: false, error: "Valid title and https:// URL are required." },
        { status: 400 }
      );
    }

    const skills = Array.isArray(body.skills)
      ? body.skills.map((s: any) => String(s).trim()).filter(Boolean)
      : String(body.skills || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const matchedSkillGap = body.matchedSkillGap ? String(body.matchedSkillGap).trim() : null;
    if (matchedSkillGap && !skills.some((s: string) => s.toLowerCase() === matchedSkillGap.toLowerCase())) {
      skills.unshift(matchedSkillGap);
    }

    const roles = Array.isArray(body.roles)
      ? body.roles.map((r: any) => String(r).trim()).filter(Boolean)
      : String(body.targetRole || "Full-Stack Engineer")
          .split(",")
          .map((r) => r.trim())
          .filter(Boolean);

    const newCourse: ManagedExternalCourse = {
      id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      description: String(body.description || "").trim(),
      platform: (body.platform || "Docs") as ExternalCourseResource["platform"],
      url,
      duration: String(body.duration || "2 hrs").trim(),
      difficulty: (body.difficulty || "Intermediate") as ExternalCourseResource["difficulty"],
      category: (body.category || "Technical") as ExternalCategory,
      skills: skills.length > 0 ? skills : ["Engineering"],
      roles: roles.length > 0 ? roles : ["Software Engineer"],
      matchedSkillGap,
      targetRole: body.targetRole ? String(body.targetRole).trim() : roles[0] || null,
      active: body.active !== false,
      featured: Boolean(body.featured),
      createdAt: new Date().toISOString(),
    };

    const saved = await upsertManagedExternalCourse(newCourse);

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: "CREATE_EXTERNAL_COURSE",
      targetType: "external_course",
      targetId: saved.id,
      metadata: { title: saved.title, platform: saved.platform },
    });

    return NextResponse.json({ success: true, course: saved });
  } catch (err: any) {
    console.error("Admin external-courses POST error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to save external course", details: err.message },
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
    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json({ success: false, error: "Course ID is required." }, { status: 400 });
    }

    const existingList = await listManagedExternalCourses();
    const existing = existingList.find((c) => c.id === id);
    if (!existing) {
      return NextResponse.json({ success: false, error: "Course not found." }, { status: 404 });
    }

    const skills =
      body.skills !== undefined
        ? Array.isArray(body.skills)
          ? body.skills.map((s: any) => String(s).trim()).filter(Boolean)
          : String(body.skills || "")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
        : existing.skills;

    const roles =
      body.roles !== undefined
        ? Array.isArray(body.roles)
          ? body.roles.map((r: any) => String(r).trim()).filter(Boolean)
          : String(body.roles || "")
              .split(",")
              .map((r) => r.trim())
              .filter(Boolean)
        : body.targetRole !== undefined
        ? String(body.targetRole || "")
            .split(",")
            .map((r) => r.trim())
            .filter(Boolean)
        : existing.roles;

    const updated: ManagedExternalCourse = {
      ...existing,
      title: body.title !== undefined ? String(body.title).trim() : existing.title,
      description:
        body.description !== undefined ? String(body.description).trim() : existing.description,
      platform: body.platform !== undefined ? body.platform : existing.platform,
      url: body.url !== undefined ? String(body.url).trim() : existing.url,
      duration: body.duration !== undefined ? String(body.duration).trim() : existing.duration,
      difficulty: body.difficulty !== undefined ? body.difficulty : existing.difficulty,
      category: body.category !== undefined ? body.category : existing.category,
      skills,
      roles: roles.length > 0 ? roles : existing.roles,
      matchedSkillGap:
        body.matchedSkillGap !== undefined
          ? body.matchedSkillGap
            ? String(body.matchedSkillGap).trim()
            : null
          : existing.matchedSkillGap,
      targetRole:
        body.targetRole !== undefined
          ? body.targetRole
            ? String(body.targetRole).trim()
            : null
          : existing.targetRole,
      active: body.active !== undefined ? Boolean(body.active) : existing.active,
      featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
    };

    const saved = await upsertManagedExternalCourse(updated);

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: "UPDATE_EXTERNAL_COURSE",
      targetType: "external_course",
      targetId: saved.id,
      metadata: { title: saved.title, active: saved.active, featured: saved.featured },
    });

    return NextResponse.json({ success: true, course: saved });
  } catch (err: any) {
    console.error("Admin external-courses PATCH error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to update external course", details: err.message },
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

    await deleteManagedExternalCourse(id);

    await logAdminAuditAction({
      adminUserId: auth.user!.id,
      action: "DELETE_EXTERNAL_COURSE",
      targetType: "external_course",
      targetId: id,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Admin external-courses DELETE error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to delete external course", details: err.message },
      { status: 500 }
    );
  }
}
