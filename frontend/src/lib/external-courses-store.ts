import fs from "fs";
import path from "path";
import {
  EXTERNAL_COURSES_CATALOG,
  type ExternalCategory,
  type ExternalCourseResource,
} from "./external-courses";
import { getSupabaseAdminClient } from "./admin-auth";

export interface ManagedExternalCourse extends ExternalCourseResource {
  active: boolean;
  featured: boolean;
  matchedSkillGap?: string | null;
  targetRole?: string | null;
  createdAt?: string;
}

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = isServerless
  ? path.join("/tmp", "preppilot-admin-data")
  : path.resolve(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "external-courses.json");

function defaultSeededCourses(): ManagedExternalCourse[] {
  return EXTERNAL_COURSES_CATALOG.map((c, idx) => ({
    ...c,
    active: true,
    featured: idx < 4,
    matchedSkillGap: c.skills[0] || null,
    targetRole: c.roles[0] || "Full-Stack",
    createdAt: new Date(Date.now() - idx * 3600_000).toISOString(),
  }));
}

function readLocalCourses(): ManagedExternalCourse[] {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const seeded = defaultSeededCourses();
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(STORE_PATH, JSON.stringify(seeded, null, 2), "utf8");
      return seeded;
    }
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : defaultSeededCourses();
  } catch {
    return defaultSeededCourses();
  }
}

function writeLocalCourses(courses: ManagedExternalCourse[]) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(courses, null, 2), "utf8");
  } catch (err) {
    console.warn("Failed writing local external courses store:", err);
  }
}

function fromDbRow(row: any): ManagedExternalCourse {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description || ""),
    platform: (row.platform || "Docs") as ExternalCourseResource["platform"],
    url: String(row.url),
    duration: String(row.duration || "2 hrs"),
    difficulty: (row.difficulty || "Intermediate") as ExternalCourseResource["difficulty"],
    category: (row.category || "Technical") as ExternalCategory,
    skills: Array.isArray(row.skills) ? row.skills : [],
    roles: Array.isArray(row.roles) ? row.roles : [],
    matchedSkillGap: row.matched_skill_gap || null,
    targetRole: row.target_role || null,
    active: row.active !== false,
    featured: Boolean(row.featured),
    createdAt: row.created_at || new Date().toISOString(),
  };
}

export async function listManagedExternalCourses(): Promise<ManagedExternalCourse[]> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("external_courses")
        .select("*")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (!error && Array.isArray(data)) {
        if (data.length === 0) {
          // Seed initial catalog into Supabase table if empty
          const seeded = defaultSeededCourses();
          await supabase.from("external_courses").upsert(
            seeded.map((c) => ({
              id: c.id,
              title: c.title,
              description: c.description,
              platform: c.platform,
              url: c.url,
              duration: c.duration,
              difficulty: c.difficulty,
              category: c.category,
              skills: c.skills,
              roles: c.roles,
              matched_skill_gap: c.matchedSkillGap || null,
              target_role: c.targetRole || null,
              active: c.active,
              featured: c.featured,
            }))
          );
          return seeded;
        }
        return data.map(fromDbRow);
      }
    } catch {
      // fall through to local file store
    }
  }
  return readLocalCourses();
}

export async function upsertManagedExternalCourse(
  course: ManagedExternalCourse
): Promise<ManagedExternalCourse> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("external_courses")
        .upsert({
          id: course.id,
          title: course.title,
          description: course.description,
          platform: course.platform,
          url: course.url,
          duration: course.duration,
          difficulty: course.difficulty,
          category: course.category,
          skills: course.skills,
          roles: course.roles,
          matched_skill_gap: course.matchedSkillGap || null,
          target_role: course.targetRole || null,
          active: course.active,
          featured: course.featured,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();
      if (!error && data) {
        return fromDbRow(data);
      }
    } catch {
      // fallback to local store
    }
  }

  const all = readLocalCourses();
  const idx = all.findIndex((c) => c.id === course.id);
  if (idx >= 0) {
    all[idx] = course;
  } else {
    all.unshift(course);
  }
  writeLocalCourses(all);
  return course;
}

export async function deleteManagedExternalCourse(id: string): Promise<boolean> {
  const supabase = getSupabaseAdminClient();
  if (supabase) {
    try {
      const { error } = await supabase.from("external_courses").delete().eq("id", id);
      if (!error) return true;
    } catch {
      // fallback to local store
    }
  }

  const all = readLocalCourses();
  const next = all.filter((c) => c.id !== id);
  writeLocalCourses(next);
  return next.length !== all.length;
}
