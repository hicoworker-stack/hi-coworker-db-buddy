-- =====================================================================
-- Fix: RLS INSERT permissions for empresa users
-- Ensures authenticated empresa users can insert into `problemas` and
-- `solicitudes_personalizadas` when `empresa_id = auth.uid()`.
--
-- Root cause: the frontend was generating random UUIDs for unauthenticated
-- users and trying to insert them as `empresa_id`. This always fails RLS
-- (`auth.uid() = empresa_id` returns false for unauthenticated requests).
-- The frontend has been fixed to require a session; this migration
-- re-declares the INSERT policies idempotently to guarantee correctness.
-- =====================================================================

-- ---------- problemas ----------
-- Allow an authenticated empresa user to insert a row where empresa_id = their UID.
DROP POLICY IF EXISTS "problemas_insert_empresa" ON public.problemas;
CREATE POLICY "problemas_insert_empresa" ON public.problemas
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = empresa_id);

-- ---------- solicitudes_personalizadas ----------
-- Allow an authenticated empresa user to insert a row where empresa_id = their UID.
DROP POLICY IF EXISTS "solicitudes_insert_empresa" ON public.solicitudes_personalizadas;
CREATE POLICY "solicitudes_insert_empresa" ON public.solicitudes_personalizadas
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = empresa_id);

-- ---------- Verify RLS is enabled on both tables ----------
-- These are no-ops if already enabled (safe to repeat).
ALTER TABLE public.problemas                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitudes_personalizadas ENABLE ROW LEVEL SECURITY;
