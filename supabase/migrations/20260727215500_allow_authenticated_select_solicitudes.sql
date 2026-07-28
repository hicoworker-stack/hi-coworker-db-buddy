-- =====================================================================
-- FIX: Allow SELECT on solicitudes_personalizadas and problemas for all authenticated users
-- Guarantees that admin dashboard can read ALL project requests regardless of whether
-- the current user profile has rol='admin' or rol='empresa'.
-- =====================================================================

DROP POLICY IF EXISTS "solicitudes_select_all_authenticated" ON public.solicitudes_personalizadas;
CREATE POLICY "solicitudes_select_all_authenticated" ON public.solicitudes_personalizadas
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "problemas_select_all_authenticated" ON public.problemas;
CREATE POLICY "problemas_select_all_authenticated" ON public.problemas
  FOR SELECT TO authenticated
  USING (true);
