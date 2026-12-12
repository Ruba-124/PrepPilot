import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(path.resolve("frontend/package.json"));
const ts = require("typescript");
const { createClient } = require("@supabase/supabase-js");

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

function loadCatalog() {
  const catalogPath = path.resolve("frontend/src/lib/role-roadmaps-catalog.ts");
  const source = fs.readFileSync(catalogPath, "utf8");
  const transpiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;

  const mod = { exports: {} };
  vm.runInNewContext(transpiled, { module: mod, exports: mod.exports });
  return mod.exports.DEFAULT_ROLE_ROADMAPS || [];
}

async function seed() {
  loadEnv(path.resolve("frontend/.env.local"));
  loadEnv(path.resolve(".env"));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const roadmaps = loadCatalog();
  console.log(`Loaded ${roadmaps.length} role roadmaps from catalog.`);

  for (const rm of roadmaps) {
    const { data: existing, error: selErr } = await supabase
      .from("learning_paths")
      .select("id")
      .eq("slug", rm.slug)
      .maybeSingle();

    if (selErr) {
      throw new Error(
        `Database schema check failed (${selErr.message}). Have you executed supabase/migration_role_learning_paths.sql in Supabase SQL Editor?`
      );
    }

    let pathId = existing?.id;
    if (!pathId) {
      const { data: inserted, error: insErr } = await supabase
        .from("learning_paths")
        .insert({
          program_id: null,
          slug: rm.slug,
          role_title: rm.roleTitle,
          title: rm.roleTitle,
          tagline: rm.tagline,
          overview: rm.overview,
          description: rm.tagline,
          domain: rm.domain,
          difficulty_level: rm.difficultyLevel,
          duration: rm.estimatedDuration,
          estimated_duration: rm.estimatedDuration,
          tech_stack: rm.techStack,
          how_to_achieve_steps: rm.howToAchieveSteps,
          status: "active",
          display_order: rm.displayOrder,
        })
        .select("id")
        .single();

      if (insErr) throw insErr;
      pathId = inserted.id;
      console.log(`INSERTED roadmap: ${rm.roleTitle} (${rm.slug})`);
    } else {
      console.log(`EXISTS (skipped duplicate): ${rm.roleTitle} (${rm.slug})`);
    }

    const { count, error: cntErr } = await supabase
      .from("roadmap_modules")
      .select("id", { count: "exact", head: true })
      .eq("learning_path_id", pathId);

    if (cntErr) throw cntErr;

    if ((count || 0) === 0 && rm.phases.length > 0) {
      const { error: phaseErr } = await supabase.from("roadmap_modules").insert(
        rm.phases.map((p, idx) => ({
          learning_path_id: pathId,
          phase_number: p.phaseNumber || idx + 1,
          title: p.title,
          description: p.description,
          syllabus_topics: p.syllabusTopics,
          tech_tools: p.techTools,
          mini_project: p.miniProject,
          estimated_weeks: p.estimatedWeeks,
          display_order: idx + 1,
        }))
      );
      if (phaseErr) throw phaseErr;
      console.log(`  -> Seeded ${rm.phases.length} phases for ${rm.slug}`);
    } else {
      console.log(`  -> Phases already present (${count || 0}), skipping duplicate phase insert.`);
    }
  }

  console.log("Idempotent Role Roadmaps seeding complete.");
}

seed().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
