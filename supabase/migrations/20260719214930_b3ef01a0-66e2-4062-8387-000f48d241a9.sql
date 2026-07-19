ALTER VIEW public.chatbots_publicos SET (security_invoker = true);

-- Ensure anon/authenticated can read the underlying columns via the view.
GRANT SELECT (id, nombre, tono, activo) ON public.chatbots TO anon, authenticated;