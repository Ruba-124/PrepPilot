-- AI-Powered Interview Preparation System (PrepPilot) — Supabase Schema
-- Run this in the Supabase SQL editor on a fresh project, or use migrations.

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. PROFILES TABLE (Extends auth.users)
-- ------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  target_role text,
  resume_text text,
  resume_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);

-- ------------------------------------------------------------------------------
-- 2. PROGRAMMES TABLE (Structured training & placement preparation)
-- ------------------------------------------------------------------------------
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  domain text,
  category text,
  difficulty_level text not null default 'Intermediate' 
    check (difficulty_level in ('Foundational', 'Intermediate', 'Advanced', 'All Levels')),
  duration text default '8 Weeks',
  thumbnail_url text,
  status text not null default 'active' check (status in ('active', 'inactive', 'draft')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists programs_status_idx on public.programs (status);
create index if not exists programs_category_idx on public.programs (category);
create index if not exists programs_difficulty_idx on public.programs (difficulty_level);

-- ------------------------------------------------------------------------------
-- 3. LEARNING PATHS TABLE (Role-Based Roadmaps & Programme Tracks)
-- ------------------------------------------------------------------------------
create table if not exists public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  program_id uuid references public.programs (id) on delete cascade,
  slug text unique,
  role_title text,
  title text not null,
  tagline text,
  overview text,
  description text,
  domain text,
  difficulty_level text not null default 'Intermediate' 
    check (difficulty_level in ('Beginner', 'Intermediate', 'Advanced', 'Foundational', 'All Levels')),
  estimated_duration text default '12 Weeks',
  duration text default '4 Weeks',
  tech_stack jsonb not null default '[]'::jsonb,
  how_to_achieve_steps jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'inactive', 'draft')),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists learning_paths_program_id_idx on public.learning_paths (program_id);
create index if not exists learning_paths_slug_idx on public.learning_paths (slug);
create index if not exists learning_paths_status_idx on public.learning_paths (status);
create index if not exists learning_paths_display_order_idx on public.learning_paths (display_order);

-- ------------------------------------------------------------------------------
-- 4. LEARNING MODULES & ROADMAP SYLLABUS MODULES TABLES
-- ------------------------------------------------------------------------------
create table if not exists public.learning_modules (
  id uuid primary key default gen_random_uuid(),
  learning_path_id uuid not null references public.learning_paths (id) on delete cascade,
  title text not null,
  description text,
  learning_objectives text[] default '{}',
  content text,
  resource_url text,
  estimated_duration text default '45 mins',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists learning_modules_learning_path_id_idx on public.learning_modules (learning_path_id);
create index if not exists learning_modules_display_order_idx on public.learning_modules (display_order);

-- Phase-ordered Role Roadmap Syllabus Modules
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

create index if not exists roadmap_modules_path_order_idx on public.roadmap_modules (learning_path_id, display_order);
create index if not exists roadmap_modules_path_phase_idx on public.roadmap_modules (learning_path_id, phase_number);

-- ------------------------------------------------------------------------------
-- 5. PROGRAM ENROLLMENTS TABLE (Candidate enrolled in a programme)
-- ------------------------------------------------------------------------------
create table if not exists public.program_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  program_id uuid not null references public.programs (id) on delete cascade,
  progress numeric(5,2) not null default 0.00,
  status text not null default 'enrolled' check (status in ('enrolled', 'in_progress', 'completed', 'dropped')),
  created_at timestamptz not null default now(),
  unique(user_id, program_id)
);

create index if not exists program_enrollments_user_id_idx on public.program_enrollments (user_id);
create index if not exists program_enrollments_program_id_idx on public.program_enrollments (program_id);

-- ------------------------------------------------------------------------------
-- 6. MODULE PROGRESS TABLE (Candidate progress per module)
-- ------------------------------------------------------------------------------
create table if not exists public.module_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  module_id uuid not null references public.learning_modules (id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  completion_date timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, module_id)
);

create index if not exists module_progress_user_id_idx on public.module_progress (user_id);
create index if not exists module_progress_module_id_idx on public.module_progress (module_id);
create index if not exists module_progress_status_idx on public.module_progress (status);

-- Student Roadmap Progress (Tracks completion per role roadmap module)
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

create index if not exists student_roadmap_progress_user_path_idx on public.student_roadmap_progress (user_id, learning_path_id);
create index if not exists student_roadmap_progress_module_idx on public.student_roadmap_progress (module_id);
create index if not exists student_roadmap_progress_completed_idx on public.student_roadmap_progress (user_id, is_completed);

-- ------------------------------------------------------------------------------
-- 7. SESSIONS TABLE (Mock interview sessions)
-- ------------------------------------------------------------------------------
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null,
  domain text,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'abandoned')),
  overall_score numeric(5,2),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists sessions_user_id_idx on public.sessions (user_id);

-- ------------------------------------------------------------------------------
-- 8. QUESTIONS & ANSWERS TABLES
-- ------------------------------------------------------------------------------
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions (id) on delete cascade,
  order_index int not null,
  prompt text not null,
  category text,
  created_at timestamptz not null default now()
);

create index if not exists questions_session_id_idx on public.questions (session_id);

create table if not exists public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  session_id uuid not null references public.sessions (id) on delete cascade,
  answer_text text not null,
  score numeric(5,2),
  strengths text[],
  weaknesses text[],
  feedback text,
  created_at timestamptz not null default now()
);

create index if not exists answers_session_id_idx on public.answers (session_id);

-- ------------------------------------------------------------------------------
-- 9. RESUME ANALYSIS & INTERVIEW REPORTS TABLES
-- ------------------------------------------------------------------------------
create table if not exists public.resume_analysis (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  file_name text not null,
  file_url text,
  parsed_text text not null,
  summary text,
  skills text[] default '{}',
  technologies text[] default '{}',
  projects jsonb default '[]'::jsonb,
  experience jsonb default '[]'::jsonb,
  certifications text[] default '{}',
  interview_topics text[] default '{}',
  potential_weaknesses text[] default '{}',
  created_at timestamptz not null default now()
);

create index if not exists resume_analysis_user_id_idx on public.resume_analysis (user_id);

-- Role-Based ATS Resume Analyzer History (per-student multi-run history)
create table if not exists public.resume_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  file_name text not null,
  resume_text text not null,
  target_role text not null,
  job_description text,
  ats_score integer not null check (ats_score >= 0 and ats_score <= 100),
  score_breakdown jsonb not null default '{}'::jsonb,
  strengths jsonb not null default '[]'::jsonb,
  weaknesses jsonb not null default '[]'::jsonb,
  missing_keywords jsonb not null default '{"found_keywords":[],"missing_keywords":[]}'::jsonb,
  formatting_feedback jsonb not null default '[]'::jsonb,
  improvement_suggestions jsonb not null default '[]'::jsonb,
  priority_action_plan jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists resume_analyses_user_created_idx
  on public.resume_analyses (user_id, created_at desc);

create table if not exists public.interview_reports (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  overall_score numeric(5,2) not null,
  technical_score numeric(5,2),
  communication_score numeric(5,2),
  depth_score numeric(5,2),
  resume_knowledge_score numeric(5,2),
  strengths text[] default '{}',
  weaknesses text[] default '{}',
  recommended_topics text[] default '{}',
  summary_narrative text,
  created_at timestamptz not null default now()
);

create index if not exists interview_reports_session_id_idx on public.interview_reports (session_id);
create index if not exists interview_reports_user_id_idx on public.interview_reports (user_id);

-- ------------------------------------------------------------------------------
-- 10. ADMIN AUDIT LOGS & NOTIFICATIONS
-- ------------------------------------------------------------------------------
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references public.profiles (id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_logs_created_at_idx on public.admin_audit_logs (created_at desc);

create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  category text not null default 'system' check (category in ('system', 'announcement', 'assessment', 'security')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.programs enable row level security;
alter table public.program_enrollments enable row level security;
alter table public.learning_paths enable row level security;
alter table public.learning_modules enable row level security;
alter table public.roadmap_modules enable row level security;
alter table public.module_progress enable row level security;
alter table public.student_roadmap_progress enable row level security;
alter table public.sessions enable row level security;
alter table public.questions enable row level security;
alter table public.answers enable row level security;
alter table public.resume_analysis enable row level security;
alter table public.resume_analyses enable row level security;
alter table public.interview_reports enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.admin_notifications enable row level security;

-- Helper function to check admin role without recursive RLS evaluation
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Profiles: Owner read/write (cannot escalate own role), Admin full access
create policy "profiles: owner read" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

create policy "profiles: owner insert" on public.profiles
  for insert with check ((auth.uid() = id and role = 'user') or public.is_admin());

create policy "profiles: owner update" on public.profiles
  for update using (auth.uid() = id or public.is_admin())
  with check (
    (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()))
    or public.is_admin()
  );

create policy "profiles: admin delete" on public.profiles
  for delete using (public.is_admin());

-- Programs: Public/Active read, Admin write
create policy "programs: read active" on public.programs
  for select using (status = 'active' or public.is_admin());

create policy "programs: admin write" on public.programs
  for all using (public.is_admin()) with check (public.is_admin());

-- Learning Paths: Active read (standalone roadmaps OR active parent programme), Admin write
create policy "learning_paths: read active" on public.learning_paths
  for select using (
    (status = 'active' and (
      program_id is null or exists (
        select 1 from public.programs p where p.id = program_id and p.status = 'active'
      )
    )) or public.is_admin()
  );

create policy "learning_paths: admin write" on public.learning_paths
  for all using (public.is_admin()) with check (public.is_admin());

-- Roadmap Syllabus Modules: Read if parent learning path is active, Admin write
create policy "roadmap_modules: read active" on public.roadmap_modules
  for select using (exists (
    select 1 from public.learning_paths lp
    where lp.id = learning_path_id
      and (lp.status = 'active' or public.is_admin())
  ));

create policy "roadmap_modules: admin write" on public.roadmap_modules
  for all using (public.is_admin()) with check (public.is_admin());

-- Learning Modules: Read if path and parent programme are active, Admin write
create policy "learning_modules: read active" on public.learning_modules
  for select using (exists (
    select 1 from public.learning_paths lp
    join public.programs p on p.id = lp.program_id
    where lp.id = learning_path_id
      and ((lp.status = 'active' and p.status = 'active') or public.is_admin())
  ));

create policy "learning_modules: admin write" on public.learning_modules
  for all using (public.is_admin()) with check (public.is_admin());

-- Program Enrollments: Owner read, enrol only in active programmes, Admin oversight
create policy "program_enrollments: owner read" on public.program_enrollments
  for select using (user_id = auth.uid() or public.is_admin());

create policy "program_enrollments: owner insert active" on public.program_enrollments
  for insert with check (
    (user_id = auth.uid() and exists (
      select 1 from public.programs p where p.id = program_id and p.status = 'active'
    )) or public.is_admin()
  );

create policy "program_enrollments: owner update" on public.program_enrollments
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy "program_enrollments: admin delete" on public.program_enrollments
  for delete using (public.is_admin());

-- Module Progress: Owner read/write (only for enrolled programmes), Admin oversight
create policy "module_progress: student and admin access" on public.module_progress
  for all using (user_id = auth.uid() or public.is_admin())
  with check (
    (user_id = auth.uid() and exists (
      select 1
      from public.learning_modules lm
      join public.learning_paths lp on lp.id = lm.learning_path_id
      join public.program_enrollments pe on pe.program_id = lp.program_id
      where lm.id = module_id and pe.user_id = auth.uid()
    )) or public.is_admin()
  );

-- Student Roadmap Progress: Strict owner read/write for their own records, Admin read oversight
create policy "student_roadmap_progress: owner or admin select" on public.student_roadmap_progress
  for select to authenticated using (auth.uid() = user_id or public.is_admin());

create policy "student_roadmap_progress: owner insert" on public.student_roadmap_progress
  for insert to authenticated with check (auth.uid() = user_id);

create policy "student_roadmap_progress: owner update" on public.student_roadmap_progress
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "student_roadmap_progress: owner delete" on public.student_roadmap_progress
  for delete to authenticated using (auth.uid() = user_id);

-- Sessions & Assessment policies
create policy "sessions: owner read/write" on public.sessions
  for all using (auth.uid() = user_id or exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  )) with check (auth.uid() = user_id or exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

create policy "questions: owner via session" on public.questions
  for all using (
    exists (select 1 from public.sessions s where s.id = session_id and (s.user_id = auth.uid() or exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'
    )))
  ) with check (
    exists (select 1 from public.sessions s where s.id = session_id and (s.user_id = auth.uid() or exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'
    )))
  );

create policy "answers: owner via session" on public.answers
  for all using (
    exists (select 1 from public.sessions s where s.id = session_id and (s.user_id = auth.uid() or exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'
    )))
  ) with check (
    exists (select 1 from public.sessions s where s.id = session_id and (s.user_id = auth.uid() or exists (
      select 1 from public.profiles where id = auth.uid() and role = 'admin'
    )))
  );

-- Resume Analysis & Reports
create policy "resume_analysis: owner read/write" on public.resume_analysis
  for all using (user_id = auth.uid() or exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

-- Role-Based ATS Resume Analyses: strict owner-only SELECT, INSERT, DELETE
create policy "resume_analyses: owner select" on public.resume_analyses
  for select to authenticated using (auth.uid() = user_id);

create policy "resume_analyses: owner insert" on public.resume_analyses
  for insert to authenticated with check (auth.uid() = user_id);

create policy "resume_analyses: owner delete" on public.resume_analyses
  for delete to authenticated using (auth.uid() = user_id);

create policy "interview_reports: owner read/write" on public.interview_reports
  for all using (user_id = auth.uid() or exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

-- Admin system tables
create policy "admin_audit_logs: admin read" on public.admin_audit_logs
  for select using (exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));

create policy "admin_notifications: admin read/write" on public.admin_notifications
  for all using (exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  ));
