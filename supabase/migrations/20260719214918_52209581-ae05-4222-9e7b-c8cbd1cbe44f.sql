-- Remove public read of chatbot messages (leaked conversation contents)
DROP POLICY IF EXISTS cb_mensajes_select_publico_si_activo ON public.chatbot_mensajes;

-- Remove unauthenticated insert of chatbot messages (allowed forging conversations)
DROP POLICY IF EXISTS cb_mensajes_insert_publico_si_activo ON public.chatbot_mensajes;

-- Remove public read of full chatbot rows (leaked prompt_sistema)
DROP POLICY IF EXISTS chatbots_select_publico_si_activo ON public.chatbots;

-- Safe public view: only non-sensitive columns for active chatbots.
-- Uses default (definer) semantics so anon/authenticated can read it without
-- exposing prompt_sistema or empresa_id from the underlying table.
DROP VIEW IF EXISTS public.chatbots_publicos;
CREATE VIEW public.chatbots_publicos AS
SELECT id, nombre, tono, activo
FROM public.chatbots
WHERE activo = true;

REVOKE ALL ON public.chatbots_publicos FROM PUBLIC;
GRANT SELECT ON public.chatbots_publicos TO anon, authenticated;