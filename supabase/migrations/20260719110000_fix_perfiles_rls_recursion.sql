-- Migration: Fix infinite recursion in perfiles RLS policies
-- By adding short-circuiting to check auth.uid() <> id before calling es_admin(),
-- we prevent the query planner from causing infinite recursive calls.

-- 1. Drop existing policies on public.perfiles
DROP POLICY IF EXISTS "perfiles_select_propio_o_admin" ON public.perfiles;
DROP POLICY IF EXISTS "perfiles_update_propio_o_admin" ON public.perfiles;

-- 2. Recreate policies with recursion-safe short-circuiting
CREATE POLICY "perfiles_select_propio_o_admin" ON public.perfiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR (auth.uid() <> id AND public.es_admin()));

CREATE POLICY "perfiles_update_propio_o_admin" ON public.perfiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id OR (auth.uid() <> id AND public.es_admin()))
  WITH CHECK (auth.uid() = id OR (auth.uid() <> id AND public.es_admin()));
