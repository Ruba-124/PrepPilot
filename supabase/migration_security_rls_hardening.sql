-- ==============================================================================
-- PrepPilot: RLS Security Hardening Migration
-- Description:
--   1. Adds non-recursive SECURITY DEFINER helper public.is_admin()
--   2. Prevents students from escalating their own role via profiles updates
--   3. Enforces active-programme check inside program_enrollments RLS
--   4. Enforces parent active-programme check inside learning_paths & learning_modules
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- 1. PROFILES RLS: prevent self role-escalation
DROP POLICY IF EXISTS "profiles: owner read/write" ON public.profiles;
DROP POLICY IF EXISTS "profiles: owner read" ON public.profiles;
DROP POLICY IF EXISTS "profiles: owner insert" ON public.profiles;
DROP POLICY IF EXISTS "profiles: owner update" ON public.profiles;
DROP POLICY IF EXISTS "profiles: admin all" ON public.profiles;

CREATE POLICY "profiles: owner read" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "profiles: owner insert" ON public.profiles
  FOR INSERT WITH CHECK (
    (auth.uid() = id AND role = 'user') OR public.is_admin()
  );

CREATE POLICY "profiles: owner update" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (
    (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()))
    OR public.is_admin()
  );

CREATE POLICY "profiles: admin all" ON public.profiles
  FOR DELETE USING (public.is_admin());

-- 2. PROGRAMS RLS
DROP POLICY IF EXISTS "programs: read active" ON public.programs;
DROP POLICY IF EXISTS "programs: admin write" ON public.programs;

CREATE POLICY "programs: read active" ON public.programs
  FOR SELECT USING (status = 'active' OR public.is_admin());

CREATE POLICY "programs: admin write" ON public.programs
  FOR ALL USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. LEARNING PATHS RLS: active only when parent programme is also active
DROP POLICY IF EXISTS "learning_paths: read active" ON public.learning_paths;
DROP POLICY IF EXISTS "learning_paths: admin write" ON public.learning_paths;

CREATE POLICY "learning_paths: read active" ON public.learning_paths
  FOR SELECT USING (
    (
      status = 'active'
      AND EXISTS (
        SELECT 1 FROM public.programs p
        WHERE p.id = program_id AND p.status = 'active'
      )
    )
    OR public.is_admin()
  );

CREATE POLICY "learning_paths: admin write" ON public.learning_paths
  FOR ALL USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4. LEARNING MODULES RLS
DROP POLICY IF EXISTS "learning_modules: read active" ON public.learning_modules;
DROP POLICY IF EXISTS "learning_modules: admin write" ON public.learning_modules;

CREATE POLICY "learning_modules: read active" ON public.learning_modules
  FOR SELECT USING (
    EXISTS (
      SELECT 1
      FROM public.learning_paths lp
      JOIN public.programs p ON p.id = lp.program_id
      WHERE lp.id = learning_path_id
        AND ((lp.status = 'active' AND p.status = 'active') OR public.is_admin())
    )
  );

CREATE POLICY "learning_modules: admin write" ON public.learning_modules
  FOR ALL USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5. PROGRAM ENROLLMENTS RLS: student can only enrol in active programmes & view own rows
DROP POLICY IF EXISTS "program_enrollments: owner read/write" ON public.program_enrollments;

CREATE POLICY "program_enrollments: owner read/write" ON public.program_enrollments
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "program_enrollments: owner insert active" ON public.program_enrollments;
CREATE POLICY "program_enrollments: owner insert active" ON public.program_enrollments
  FOR INSERT WITH CHECK (
    (
      user_id = auth.uid()
      AND EXISTS (
        SELECT 1 FROM public.programs p
        WHERE p.id = program_id AND p.status = 'active'
      )
    )
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "program_enrollments: owner update" ON public.program_enrollments;
CREATE POLICY "program_enrollments: owner update" ON public.program_enrollments
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "program_enrollments: admin delete" ON public.program_enrollments;
CREATE POLICY "program_enrollments: admin delete" ON public.program_enrollments
  FOR DELETE USING (public.is_admin());

-- 6. MODULE PROGRESS RLS: student may only create/update progress for modules in enrolled programmes
DROP POLICY IF EXISTS "module_progress: student and admin access" ON public.module_progress;

CREATE POLICY "module_progress: student and admin access" ON public.module_progress
  FOR ALL USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (
    (
      user_id = auth.uid()
      AND EXISTS (
        SELECT 1
        FROM public.learning_modules lm
        JOIN public.learning_paths lp ON lp.id = lm.learning_path_id
        JOIN public.program_enrollments pe ON pe.program_id = lp.program_id
        WHERE lm.id = module_id AND pe.user_id = auth.uid()
      )
    )
    OR public.is_admin()
  );
