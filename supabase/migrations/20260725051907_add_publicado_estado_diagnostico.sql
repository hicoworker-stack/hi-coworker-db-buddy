-- Add "publicado" as a new value to the estado_diagnostico enum.
-- The application already uses this state throughout the diagnostic
-- results and publish flow, but the value was missing from the enum,
-- causing every "Publicar" action to fail silently.
ALTER TYPE public.estado_diagnostico ADD VALUE IF NOT EXISTS 'publicado';
