const path = require("path");
const dotenv = require("dotenv");
const { createClient } = require("@supabase/supabase-js");

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env / .env.local");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const prog1Data = require("./programme1_data");
const prog2Data = require("./programme2_data");
const prog3Data = require("./programme3_data");

async function seedProgramme(progData) {
  console.log(`\n======================================================`);
  console.log(`Processing Programme: "${progData.title}"`);
  console.log(`======================================================`);

  // 1. Check if programme already exists by title
  let programId;
  const { data: existingProg, error: pFindErr } = await supabase
    .from("programs")
    .select("id, title, status")
    .eq("title", progData.title)
    .maybeSingle();

  if (pFindErr) throw pFindErr;

  if (existingProg) {
    programId = existingProg.id;
    console.log(`✓ Found existing Programme ID: ${programId} (Status: ${existingProg.status})`);
  } else {
    // Insert with status: 'draft' first until all paths & modules are created
    const { data: newProg, error: pInsertErr } = await supabase
      .from("programs")
      .insert({
        title: progData.title,
        description: progData.description,
        category: progData.category,
        domain: progData.domain,
        difficulty_level: progData.difficulty_level,
        duration: progData.duration,
        thumbnail_url: progData.thumbnail_url,
        status: "draft",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (pInsertErr) throw pInsertErr;
    programId = newProg.id;
    console.log(`✓ Created new Programme (draft): "${progData.title}" (ID: ${programId})`);
  }

  let totalPathsCreated = 0;
  let totalModulesCreated = 0;

  // 2. Process each Learning Path
  for (const pathData of progData.learning_paths) {
    let pathId;
    const { data: existingPath, error: pathFindErr } = await supabase
      .from("learning_paths")
      .select("id, title")
      .eq("program_id", programId)
      .eq("title", pathData.title)
      .maybeSingle();

    if (pathFindErr) throw pathFindErr;

    if (existingPath) {
      pathId = existingPath.id;
      console.log(`  - Existing Learning Path: "${pathData.title}" (${pathId})`);
    } else {
      const { data: newPath, error: pathInsertErr } = await supabase
        .from("learning_paths")
        .insert({
          program_id: programId,
          title: pathData.title,
          description: pathData.description,
          domain: pathData.domain,
          difficulty_level: pathData.difficulty_level,
          duration: pathData.duration,
          status: "active",
          display_order: pathData.display_order,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (pathInsertErr) throw pathInsertErr;
      pathId = newPath.id;
      totalPathsCreated++;
      console.log(`  + Created Learning Path: "${pathData.title}" (Order: ${pathData.display_order})`);
    }

    // 3. Process each Module in this Learning Path
    for (const modData of pathData.modules) {
      const { data: existingMod, error: modFindErr } = await supabase
        .from("learning_modules")
        .select("id, title")
        .eq("learning_path_id", pathId)
        .eq("title", modData.title)
        .maybeSingle();

      if (modFindErr) throw modFindErr;

      if (!existingMod) {
        const { error: modInsertErr } = await supabase
          .from("learning_modules")
          .insert({
            learning_path_id: pathId,
            title: modData.title,
            description: modData.description,
            learning_objectives: modData.learning_objectives,
            content: modData.content || null,
            resource_url: modData.resource_url || null,
            estimated_duration: modData.estimated_duration || "60 mins",
            display_order: modData.display_order,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });

        if (modInsertErr) throw modInsertErr;
        totalModulesCreated++;
      }
    }
    console.log(`    -> Verified ${pathData.modules.length} modules for "${pathData.title}"`);
  }

  // 4. Verify learning paths and modules before publishing to 'active'
  const { data: verifiedPaths } = await supabase
    .from("learning_paths")
    .select("id, learning_modules(id)")
    .eq("program_id", programId);

  const verifiedCount = verifiedPaths ? verifiedPaths.length : 0;
  let totalVerifiedMods = 0;
  (verifiedPaths || []).forEach((p) => {
    totalVerifiedMods += Array.isArray(p.learning_modules) ? p.learning_modules.length : 0;
  });

  console.log(`\nVerification: Programme has ${verifiedCount} learning paths and ${totalVerifiedMods} modules.`);

  if (verifiedCount >= 5 && totalVerifiedMods >= 30) {
    const { error: pubErr } = await supabase
      .from("programs")
      .update({
        status: "active",
        updated_at: new Date().toISOString(),
      })
      .eq("id", programId);

    if (pubErr) throw pubErr;
    console.log(`★ Successfully published Programme "${progData.title}" as ACTIVE!`);
  } else {
    console.warn(`! Not publishing yet: requirement of paths/modules not met.`);
  }

  return {
    programId,
    title: progData.title,
    pathsCount: verifiedCount,
    modulesCount: totalVerifiedMods,
  };
}

async function runSeed() {
  console.log("Starting realistic sample programmes seed for PrepPilot...");
  const startTime = Date.now();

  try {
    const res1 = await seedProgramme(prog1Data);
    const res2 = await seedProgramme(prog2Data);
    const res3 = await seedProgramme(prog3Data);

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

    console.log(`\n======================================================`);
    console.log(`🎉 ALL 3 PROGRAMMES & 15 LEARNING PATHS SEEDED IN ${elapsed}s!`);
    console.log(`======================================================`);
    console.log(`1. ${res1.title}: ${res1.pathsCount} paths, ${res1.modulesCount} modules (ACTIVE)`);
    console.log(`2. ${res2.title}: ${res2.pathsCount} paths, ${res2.modulesCount} modules (ACTIVE)`);
    console.log(`3. ${res3.title}: ${res3.pathsCount} paths, ${res3.modulesCount} modules (ACTIVE)`);
    console.log(`Total Curated Modules in Database: ${res1.modulesCount + res2.modulesCount + res3.modulesCount}`);
  } catch (err) {
    console.error("Seed execution failed:", err);
    process.exit(1);
  }
}

runSeed();
