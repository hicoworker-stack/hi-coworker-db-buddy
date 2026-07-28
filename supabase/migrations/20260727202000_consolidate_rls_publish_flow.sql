-- =====================================================================
-- CONSOLIDATION: Clean RLS policies for publish flow
-- Removes duplicate/conflicting policies from previous migrations and
-- re-declares a single, clean set for the empresa insert + admin select flow.
-- =====================================================================

-- 1. Drop ALL existing policies on the two critical tables
DO 
DECLARE r record;
BEGIN
  FOR r IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'solicitudes_personalizadas'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.solicitudes_personalizadas', r.policyname);
  END LOOP;

  FOR r IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'problemas'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.problemas', r.policyname);
  END LOOP;
END ;

-- 2. Ensure RLS stays enabled
ALTER TABLE public.problemas                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitudes_personalizadas ENABLE ROW LEVEL SECURITY;

-- 3. PROBLEMAS: empresa owns its rows; admin sees all
CREATE POLICY "problemas_empresa_propio" ON public.problemas
  FOR ALL TO authenticated
  USING  (auth.uid() = empresa_id)
  WITH CHECK (auth.uid() = empresa_id);

CREATE POLICY "problemas_admin_all" ON public.problemas
  FOR ALL TO authenticated
  USING  (public.es_admin())
  WITH CHECK (public.es_admin());

-- 4. SOLICITUDES_PERSONALIZADAS: empresa owns its rows; admin sees all
CREATE POLICY "solicitudes_empresa" ON public.solicitudes_personalizadas
  FOR ALL TO authenticated
  USING  (auth.uid() = empresa_id)
  WITH CHECK (auth.uid() = empresa_id);

CREATE POLICY "solicitudes_admin" ON public.solicitudes_personalizadas
  FOR ALL TO authenticated
  USING  (public.es_admin())
  WITH CHECK (public.es_admin());

-- 5. Re-grant table permissions (idempotent safety net)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.problemas                  TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.solicitudes_personalizadas TO authenticated;

-- 6. Ensure es_admin() and tiene_rol() are callable by authenticated users
GRANT EXECUTE ON FUNCTION public.es_admin()                        TO authenticated;
GRANT EXECUTE ON FUNCTION public.tiene_rol(uuid, rol_usuario) TO authenticated;
