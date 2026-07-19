-- Migration: Restore EXECUTE permissions on administrative functions for authenticated users safely and idempotently
-- Suggested filename: 20260719093000_restore_execute_permissions.sql

DO $$
BEGIN
    -- 1. Restore EXECUTE privilege on public.es_admin() to public, anon, and authenticated
    IF EXISTS (
        SELECT 1 FROM pg_proc 
        JOIN pg_namespace ON pg_proc.pronamespace = pg_namespace.oid 
        WHERE pg_namespace.nspname = 'public' AND pg_proc.proname = 'es_admin'
    ) THEN
        EXECUTE 'GRANT EXECUTE ON FUNCTION public.es_admin() TO authenticated, anon, public';
    END IF;

    -- 2. Restore EXECUTE privilege on public.tiene_rol(uuid, rol_usuario) to public, anon, and authenticated
    IF EXISTS (
        SELECT 1 FROM pg_proc 
        JOIN pg_namespace ON pg_proc.pronamespace = pg_namespace.oid 
        WHERE pg_namespace.nspname = 'public' AND pg_proc.proname = 'tiene_rol'
    ) THEN
        EXECUTE 'GRANT EXECUTE ON FUNCTION public.tiene_rol(uuid, rol_usuario) TO authenticated, anon, public';
    END IF;

    -- 3. Restore EXECUTE privilege on public.set_actualizado_en() to public, anon, and authenticated (since it runs on update triggers)
    IF EXISTS (
        SELECT 1 FROM pg_proc 
        JOIN pg_namespace ON pg_proc.pronamespace = pg_namespace.oid 
        WHERE pg_namespace.nspname = 'public' AND pg_proc.proname = 'set_actualizado_en'
    ) THEN
        EXECUTE 'GRANT EXECUTE ON FUNCTION public.set_actualizado_en() TO authenticated, anon, public';
    END IF;
END $$;
