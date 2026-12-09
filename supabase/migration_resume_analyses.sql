-- ==============================================================================
-- PrepPilot: Resume Analyzer & Role-Based ATS Score Checker Migration
-- Description:
--   Creates the standalone `public.resume_analyses` table, fast history lookup
--   index `(user_id, created_at DESC)`, and strict owner-only RLS policies
--   (SELECT, INSERT, DELETE). Preserves all existing tables and data.
-- Safe to run repeatedly (idempotent).
-- ==============================================================================

-- Ensure pgcrypto is available for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. CREATE RESUME_ANALYSES TABLE (public.resume_analyses)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.resume_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  file_name text NOT NULL,
  resume_text text NOT NULL,
  target_role text NOT NULL,
  job_description text,
  ats_score integer NOT NULL CHECK (ats_score >= 0 AND ats_score <= 100),
  score_breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  strengths jsonb NOT NULL DEFAULT '[]'::jsonb,
  weaknesses jsonb NOT NULL DEFAULT '[]'::jsonb,
  missing_keywords jsonb NOT NULL DEFAULT '{"found_keywords":[],"missing_keywords":[]}'::jsonb,
  formatting_feedback jsonb NOT NULL DEFAULT '[]'::jsonb,
  improvement_suggestions jsonb NOT NULL DEFAULT '[]'::jsonb,
  priority_action_plan jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 2. INDEX FOR FAST USER HISTORY LOOKUP
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS resume_analyses_user_created_idx
  ON public.resume_analyses (user_id, created_at DESC);

-- ------------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE public.resume_analyses ENABLE ROW LEVEL SECURITY;

-- Drop prior policies cleanly so re-running migration is safe
DROP POLICY IF EXISTS "resume_analyses: owner select" ON public.resume_analyses;
DROP POLICY IF EXISTS "resume_analyses: owner insert" ON public.resume_analyses;
DROP POLICY IF EXISTS "resume_analyses: owner delete" ON public.resume_analyses;

-- Authenticated students can ONLY read their own analyses
CREATE POLICY "resume_analyses: owner select"
  ON public.resume_analyses
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Authenticated students can ONLY insert analyses tied to their own user_id
CREATE POLICY "resume_analyses: owner insert"
  ON public.resume_analyses
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Authenticated students can ONLY delete their own analyses
CREATE POLICY "resume_analyses: owner delete"
  ON public.resume_analyses
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
