-- ==============================================================================
-- PrepPilot: Role-Based Learning Paths Upgrade Migration (Safe & Repeatable)
-- Run in Supabase SQL Editor. Preserves all existing programs, learning_paths,
-- learning_modules, enrollments, and authentication tables.
-- ==============================================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. UPGRADE public.learning_paths TO SUPPORT ROLE-BASED CAREER ROADMAPS
-- ------------------------------------------------------------------------------
alter table public.learning_paths
  alter column program_id drop not null;

-- Drop any legacy difficulty_level check constraint so 'Beginner' works alongside existing values
do $$
declare
  c_name text;
begin
  select conname into c_name
  from pg_constraint
  where conrelid = 'public.learning_paths'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) ilike '%difficulty_level%';
  if c_name is not null then
    execute format('alter table public.learning_paths drop constraint %I', c_name);
  end if;
end $$;

alter table public.learning_paths
  add constraint learning_paths_difficulty_level_check
  check (difficulty_level in ('Beginner', 'Intermediate', 'Advanced', 'Foundational', 'All Levels'));

alter table public.learning_paths
  add column if not exists slug text,
  add column if not exists role_title text,
  add column if not exists tagline text,
  add column if not exists overview text,
  add column if not exists estimated_duration text default '12 Weeks',
  add column if not exists tech_stack jsonb not null default '[]'::jsonb,
  add column if not exists how_to_achieve_steps jsonb not null default '[]'::jsonb;

-- Backfill existing learning_paths rows cleanly without overwriting admin data
update public.learning_paths
set
  role_title = coalesce(nullif(role_title, ''), title),
  overview = coalesce(nullif(overview, ''), description),
  estimated_duration = coalesce(nullif(estimated_duration, ''), duration, '12 Weeks'),
  slug = coalesce(
    nullif(slug, ''),
    trim(both '-' from regexp_replace(lower(title), '[^a-z0-9]+', '-', 'g')) || '-' || left(id::text, 6)
  )
where role_title is null
   or overview is null
   or estimated_duration is null
   or slug is null;

create unique index if not exists learning_paths_slug_unique_idx
  on public.learning_paths (slug)
  where slug is not null;

-- Allow standalone active role roadmaps (program_id is null) to be read by students
drop policy if exists "learning_paths: read active" on public.learning_paths;
create policy "learning_paths: read active" on public.learning_paths
  for select using (
    (
      status = 'active'
      and (
        program_id is null
        or exists (
          select 1 from public.programs p where p.id = program_id and p.status = 'active'
        )
      )
    )
    or public.is_admin()
  );

-- ------------------------------------------------------------------------------
-- 2. CREATE public.roadmap_modules (Phase-Ordered Syllabus Modules)
-- ------------------------------------------------------------------------------
create table if not exists public.roadmap_modules (
  id uuid primary key default gen_random_uuid(),
  learning_path_id uuid not null references public.learning_paths (id) on delete cascade,
  phase_number integer not null default 1 check (phase_number >= 1),
  title text not null,
  description text,
  syllabus_topics jsonb not null default '[]'::jsonb,
  tech_tools jsonb not null default '[]'::jsonb,
  mini_project text,
  estimated_weeks text not null default '2 Weeks',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists roadmap_modules_path_order_idx
  on public.roadmap_modules (learning_path_id, display_order);

create index if not exists roadmap_modules_path_phase_idx
  on public.roadmap_modules (learning_path_id, phase_number);

alter table public.roadmap_modules enable row level security;

drop policy if exists "roadmap_modules: read active" on public.roadmap_modules;
create policy "roadmap_modules: read active" on public.roadmap_modules
  for select using (
    exists (
      select 1 from public.learning_paths lp
      where lp.id = learning_path_id
        and (lp.status = 'active' or public.is_admin())
    )
  );

drop policy if exists "roadmap_modules: admin write" on public.roadmap_modules;
create policy "roadmap_modules: admin write" on public.roadmap_modules
  for all using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------------------------------
-- 3. CREATE public.student_roadmap_progress (Student Per-Module Completion)
-- ------------------------------------------------------------------------------
create table if not exists public.student_roadmap_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  learning_path_id uuid not null references public.learning_paths (id) on delete cascade,
  module_id uuid not null references public.roadmap_modules (id) on delete cascade,
  is_completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, module_id)
);

create index if not exists student_roadmap_progress_user_path_idx
  on public.student_roadmap_progress (user_id, learning_path_id);

create index if not exists student_roadmap_progress_module_idx
  on public.student_roadmap_progress (module_id);

create index if not exists student_roadmap_progress_completed_idx
  on public.student_roadmap_progress (user_id, is_completed);

alter table public.student_roadmap_progress enable row level security;

drop policy if exists "student_roadmap_progress: owner or admin select" on public.student_roadmap_progress;
create policy "student_roadmap_progress: owner or admin select" on public.student_roadmap_progress
  for select to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "student_roadmap_progress: owner insert" on public.student_roadmap_progress;
create policy "student_roadmap_progress: owner insert" on public.student_roadmap_progress
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "student_roadmap_progress: owner update" on public.student_roadmap_progress;
create policy "student_roadmap_progress: owner update" on public.student_roadmap_progress
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "student_roadmap_progress: owner delete" on public.student_roadmap_progress;
create policy "student_roadmap_progress: owner delete" on public.student_roadmap_progress
  for delete to authenticated
  using (auth.uid() = user_id);
