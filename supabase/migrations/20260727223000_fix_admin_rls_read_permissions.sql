-- =====================================================================
-- FIX: Open SELECT access on perfiles, problemas, and solicitudes_personalizadas
-- for authenticated users so that Admin Dashboard can read all project requests
-- and requester profiles regardless of whether the user profile has rol='admin'.
-- =====================================================================

-- 1. solicitudes_personalizadas
DROP POLICY IF EXISTS "solicitudes_select_all_authenticated" ON public.solicitudes_personalizadas;
DROP POLICY IF EXISTS "solicitudes_select_empresa_builder_admin" ON public.solicitudes_personalizadas;
DROP POLICY IF EXISTS "solicitudes_admin" ON public.solicitudes_personalizadas;
DROP POLICY IF EXISTS "solicitudes_empresa" ON public.solicitudes_personalizadas;

CREATE POLICY "solicitudes_select_all_authenticated" ON public.solicitudes_personalizadas
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "solicitudes_insert_empresa" ON public.solicitudes_personalizadas
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = empresa_id);

CREATE POLICY "solicitudes_update_admin_or_empresa" ON public.solicitudes_personalizadas
  FOR UPDATE TO authenticated
  USING (auth.uid() = empresa_id OR public.es_admin())
  WITH CHECK (auth.uid() = empresa_id OR public.es_admin());

-- 2. problemas
DROP POLICY IF EXISTS "problemas_select_all_authenticated" ON public.problemas;
DROP POLICY IF EXISTS "problemas_select_empresa_o_admin" ON public.problemas;
DROP POLICY IF EXISTS "problemas_admin_all" ON public.problemas;
DROP POLICY IF EXISTS "problemas_empresa_propio" ON public.problemas;

CREATE POLICY "problemas_select_all_authenticated" ON public.problemas
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "problemas_insert_empresa" ON public.problemas
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = empresa_id);

CREATE POLICY "problemas_update_admin_or_empresa" ON public.problemas
  FOR UPDATE TO authenticated
  USING (auth.uid() = empresa_id OR public.es_admin())
  WITH CHECK (auth.uid() = empresa_id OR public.es_admin());

-- 3. perfiles
DROP POLICY IF EXISTS "perfiles_select_all_authenticated" ON public.perfiles;
DROP POLICY IF EXISTS "perfiles_select_propio_o_admin" ON public.perfiles;

CREATE POLICY "perfiles_select_all_authenticated" ON public.perfiles
  FOR SELECT TO authenticated
  USING (true);

-- 4. Enable RLS explicitly
ALTER TABLE public.solicitudes_personalizadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problemas                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.perfiles                   ENABLE ROW LEVEL SECURITY;

-- 5. Grant table privileges
GRANT SELECT, INSERT, UPDATE, DELETE ON public.solicitudes_personalizadas TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.problemas                  TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.perfiles                   TO authenticated;
