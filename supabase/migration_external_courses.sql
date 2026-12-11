-- ==============================================================================
-- PrepPilot: Curated External Courses & Resources Table
-- ==============================================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.external_courses (
  id text PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  platform text NOT NULL DEFAULT 'Docs',
  url text NOT NULL,
  duration text NOT NULL DEFAULT '2 hrs',
  difficulty text NOT NULL DEFAULT 'Intermediate',
  category text NOT NULL DEFAULT 'Technical',
  skills text[] NOT NULL DEFAULT '{}',
  roles text[] NOT NULL DEFAULT '{}',
  matched_skill_gap text,
  target_role text,
  active boolean NOT NULL DEFAULT true,
  featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.external_courses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "external_courses: read active" ON public.external_courses;
CREATE POLICY "external_courses: read active" ON public.external_courses
  FOR SELECT USING (active = true OR public.is_admin());

DROP POLICY IF EXISTS "external_courses: admin write" ON public.external_courses;
CREATE POLICY "external_courses: admin write" ON public.external_courses
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
