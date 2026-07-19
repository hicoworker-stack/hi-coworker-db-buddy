-- Migration: Redefining administrative functions as PL/pgSQL to prevent PostgreSQL query planner inlining
-- This resolves RLS infinite recursion and permission denied errors for authenticated users.

-- 1. Redefine public.tiene_rol
CREATE OR REPLACE FUNCTION public.tiene_rol(_user_id uuid, _rol rol_usuario)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.perfiles 
    WHERE id = _user_id AND rol = _rol
  );
END;
$$;

-- 2. Redefine public.es_admin
CREATE OR REPLACE FUNCTION public.es_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN public.tiene_rol(auth.uid(), 'admin');
END;
$$;

-- 3. Restore EXECUTE privileges explicitly
GRANT EXECUTE ON FUNCTION public.tiene_rol(uuid, rol_usuario) TO authenticated, anon, public;
GRANT EXECUTE ON FUNCTION public.es_admin() TO authenticated, anon, public;
