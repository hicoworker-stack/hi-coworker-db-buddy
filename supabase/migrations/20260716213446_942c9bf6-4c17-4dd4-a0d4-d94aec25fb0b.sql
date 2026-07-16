
-- =====================================================================
-- RLS COMPLETO — Hi COWORKER
-- Reset de políticas y aplicación de mínimo privilegio.
-- =====================================================================

-- ---------- Helper: comprobar si el usuario actual es admin ----------
-- Ya existe public.es_admin() (SECURITY DEFINER) que evita recursión en RLS.

-- ---------- Habilitar RLS en todas las tablas ----------
ALTER TABLE public.perfiles                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problemas                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mensajes_diagnostico      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soluciones_recomendadas   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbots                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_mensajes          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.builders                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitudes_personalizadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proyectos                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.base_conocimiento         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eventos_analitica         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notificaciones            ENABLE ROW LEVEL SECURITY;

-- ---------- Limpiar políticas previas ----------
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN (
        'perfiles','problemas','mensajes_diagnostico','soluciones_recomendadas',
        'chatbots','chatbot_mensajes','builders','solicitudes_personalizadas',
        'proyectos','base_conocimiento','eventos_analitica','notificaciones'
      )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END $$;

-- =====================================================================
-- PERFILES: cada usuario gestiona el suyo; admin ve/edita todos.
-- =====================================================================
CREATE POLICY "perfiles_select_propio_o_admin" ON public.perfiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.es_admin());

CREATE POLICY "perfiles_insert_propio" ON public.perfiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "perfiles_update_propio_o_admin" ON public.perfiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.es_admin())
  WITH CHECK (auth.uid() = id OR public.es_admin());

CREATE POLICY "perfiles_delete_admin" ON public.perfiles
  FOR DELETE TO authenticated
  USING (public.es_admin());

-- =====================================================================
-- PROBLEMAS: solo la empresa dueña; admin total.
-- =====================================================================
CREATE POLICY "problemas_select_empresa_o_admin" ON public.problemas
  FOR SELECT TO authenticated
  USING (auth.uid() = empresa_id OR public.es_admin());

CREATE POLICY "problemas_insert_empresa" ON public.problemas
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = empresa_id);

CREATE POLICY "problemas_update_empresa_o_admin" ON public.problemas
  FOR UPDATE TO authenticated
  USING (auth.uid() = empresa_id OR public.es_admin())
  WITH CHECK (auth.uid() = empresa_id OR public.es_admin());

CREATE POLICY "problemas_delete_empresa_o_admin" ON public.problemas
  FOR DELETE TO authenticated
  USING (auth.uid() = empresa_id OR public.es_admin());

-- =====================================================================
-- MENSAJES_DIAGNOSTICO: acceso vía el problema dueño.
-- =====================================================================
CREATE POLICY "mensajes_diag_select_empresa_o_admin" ON public.mensajes_diagnostico
  FOR SELECT TO authenticated
  USING (
    public.es_admin() OR EXISTS (
      SELECT 1 FROM public.problemas p
      WHERE p.id = mensajes_diagnostico.problema_id AND p.empresa_id = auth.uid()
    )
  );

CREATE POLICY "mensajes_diag_insert_empresa" ON public.mensajes_diagnostico
  FOR INSERT TO authenticated
  WITH CHECK (
    public.es_admin() OR EXISTS (
      SELECT 1 FROM public.problemas p
      WHERE p.id = mensajes_diagnostico.problema_id AND p.empresa_id = auth.uid()
    )
  );

CREATE POLICY "mensajes_diag_delete_admin" ON public.mensajes_diagnostico
  FOR DELETE TO authenticated
  USING (public.es_admin());

-- =====================================================================
-- SOLUCIONES_RECOMENDADAS: acceso vía el problema dueño.
-- =====================================================================
CREATE POLICY "soluciones_select_empresa_o_admin" ON public.soluciones_recomendadas
  FOR SELECT TO authenticated
  USING (
    public.es_admin() OR EXISTS (
      SELECT 1 FROM public.problemas p
      WHERE p.id = soluciones_recomendadas.problema_id AND p.empresa_id = auth.uid()
    )
  );

CREATE POLICY "soluciones_update_empresa_o_admin" ON public.soluciones_recomendadas
  FOR UPDATE TO authenticated
  USING (
    public.es_admin() OR EXISTS (
      SELECT 1 FROM public.problemas p
      WHERE p.id = soluciones_recomendadas.problema_id AND p.empresa_id = auth.uid()
    )
  )
  WITH CHECK (
    public.es_admin() OR EXISTS (
      SELECT 1 FROM public.problemas p
      WHERE p.id = soluciones_recomendadas.problema_id AND p.empresa_id = auth.uid()
    )
  );

CREATE POLICY "soluciones_insert_admin" ON public.soluciones_recomendadas
  FOR INSERT TO authenticated
  WITH CHECK (public.es_admin());

CREATE POLICY "soluciones_delete_admin" ON public.soluciones_recomendadas
  FOR DELETE TO authenticated
  USING (public.es_admin());

-- =====================================================================
-- CHATBOTS: la empresa dueña gestiona; visitantes leen los activos (widget público).
-- =====================================================================
CREATE POLICY "chatbots_select_publico_si_activo" ON public.chatbots
  FOR SELECT TO anon, authenticated
  USING (activo = true);

CREATE POLICY "chatbots_select_empresa_o_admin" ON public.chatbots
  FOR SELECT TO authenticated
  USING (auth.uid() = empresa_id OR public.es_admin());

CREATE POLICY "chatbots_insert_empresa" ON public.chatbots
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = empresa_id);

CREATE POLICY "chatbots_update_empresa_o_admin" ON public.chatbots
  FOR UPDATE TO authenticated
  USING (auth.uid() = empresa_id OR public.es_admin())
  WITH CHECK (auth.uid() = empresa_id OR public.es_admin());

CREATE POLICY "chatbots_delete_empresa_o_admin" ON public.chatbots
  FOR DELETE TO authenticated
  USING (auth.uid() = empresa_id OR public.es_admin());

-- =====================================================================
-- CHATBOT_MENSAJES:
--   - Empresa dueña y admin ven todo el historial.
--   - Visitantes anónimos pueden insertar mensajes en chatbots activos.
--   - Visitantes anónimos pueden leer mensajes de chatbots activos (para renderizar hilo).
-- =====================================================================
CREATE POLICY "cb_mensajes_select_empresa_o_admin" ON public.chatbot_mensajes
  FOR SELECT TO authenticated
  USING (
    public.es_admin() OR EXISTS (
      SELECT 1 FROM public.chatbots c
      WHERE c.id = chatbot_mensajes.chatbot_id AND c.empresa_id = auth.uid()
    )
  );

CREATE POLICY "cb_mensajes_select_publico_si_activo" ON public.chatbot_mensajes
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.chatbots c
      WHERE c.id = chatbot_mensajes.chatbot_id AND c.activo = true
    )
  );

CREATE POLICY "cb_mensajes_insert_publico_si_activo" ON public.chatbot_mensajes
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.chatbots c
      WHERE c.id = chatbot_mensajes.chatbot_id AND c.activo = true
    )
  );

CREATE POLICY "cb_mensajes_delete_empresa_o_admin" ON public.chatbot_mensajes
  FOR DELETE TO authenticated
  USING (
    public.es_admin() OR EXISTS (
      SELECT 1 FROM public.chatbots c
      WHERE c.id = chatbot_mensajes.chatbot_id AND c.empresa_id = auth.uid()
    )
  );

-- =====================================================================
-- BUILDERS: cada builder ve su ficha; admin gestiona todo.
-- =====================================================================
CREATE POLICY "builders_select_propio_o_admin" ON public.builders
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.es_admin());

CREATE POLICY "builders_insert_propio" ON public.builders
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "builders_update_propio_o_admin" ON public.builders
  FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.es_admin())
  WITH CHECK (
    -- El builder no puede autoaprobarse: solo admin cambia estado/puntaje.
    (auth.uid() = id AND NOT public.es_admin()) OR public.es_admin()
  );

CREATE POLICY "builders_delete_admin" ON public.builders
  FOR DELETE TO authenticated
  USING (public.es_admin());

-- =====================================================================
-- SOLICITUDES_PERSONALIZADAS:
--   - Empresa dueña ve/crea/edita la suya.
--   - Builder asignado al proyecto derivado puede leerla.
--   - Admin total.
-- =====================================================================
CREATE POLICY "solicitudes_select_empresa_builder_admin" ON public.solicitudes_personalizadas
  FOR SELECT TO authenticated
  USING (
    public.es_admin()
    OR auth.uid() = empresa_id
    OR EXISTS (
      SELECT 1 FROM public.proyectos pr
      WHERE pr.solicitud_id = solicitudes_personalizadas.id
        AND pr.builder_id = auth.uid()
    )
  );

CREATE POLICY "solicitudes_insert_empresa" ON public.solicitudes_personalizadas
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = empresa_id);

CREATE POLICY "solicitudes_update_empresa_o_admin" ON public.solicitudes_personalizadas
  FOR UPDATE TO authenticated
  USING (auth.uid() = empresa_id OR public.es_admin())
  WITH CHECK (auth.uid() = empresa_id OR public.es_admin());

CREATE POLICY "solicitudes_delete_admin" ON public.solicitudes_personalizadas
  FOR DELETE TO authenticated
  USING (public.es_admin());

-- =====================================================================
-- PROYECTOS:
--   - Builder asignado ve/actualiza su proyecto.
--   - Empresa dueña (vía solicitud) ve su proyecto.
--   - Admin gestiona todo (asigna builder, cambia estado).
-- =====================================================================
CREATE POLICY "proyectos_select_builder_empresa_admin" ON public.proyectos
  FOR SELECT TO authenticated
  USING (
    public.es_admin()
    OR builder_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.solicitudes_personalizadas s
      WHERE s.id = proyectos.solicitud_id AND s.empresa_id = auth.uid()
    )
  );

CREATE POLICY "proyectos_insert_admin" ON public.proyectos
  FOR INSERT TO authenticated
  WITH CHECK (public.es_admin());

CREATE POLICY "proyectos_update_builder_o_admin" ON public.proyectos
  FOR UPDATE TO authenticated
  USING (public.es_admin() OR builder_id = auth.uid())
  WITH CHECK (public.es_admin() OR builder_id = auth.uid());

CREATE POLICY "proyectos_delete_admin" ON public.proyectos
  FOR DELETE TO authenticated
  USING (public.es_admin());

-- =====================================================================
-- BASE_CONOCIMIENTO: lectura para autenticados (usada por IA/RAG); escritura solo admin.
-- =====================================================================
CREATE POLICY "base_conocimiento_select_autenticados" ON public.base_conocimiento
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "base_conocimiento_insert_admin" ON public.base_conocimiento
  FOR INSERT TO authenticated
  WITH CHECK (public.es_admin());

CREATE POLICY "base_conocimiento_update_admin" ON public.base_conocimiento
  FOR UPDATE TO authenticated
  USING (public.es_admin())
  WITH CHECK (public.es_admin());

CREATE POLICY "base_conocimiento_delete_admin" ON public.base_conocimiento
  FOR DELETE TO authenticated
  USING (public.es_admin());

-- =====================================================================
-- EVENTOS_ANALITICA:
--   - Inserción libre (tracking anónimo y autenticado).
--   - Cada usuario lee los propios; admin lee todo.
-- =====================================================================
CREATE POLICY "eventos_insert_publico" ON public.eventos_analitica
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    usuario_id IS NULL OR usuario_id = auth.uid()
  );

CREATE POLICY "eventos_select_propio_o_admin" ON public.eventos_analitica
  FOR SELECT TO authenticated
  USING (usuario_id = auth.uid() OR public.es_admin());

CREATE POLICY "eventos_delete_admin" ON public.eventos_analitica
  FOR DELETE TO authenticated
  USING (public.es_admin());

-- =====================================================================
-- NOTIFICACIONES: solo el destinatario (y admin). La creación queda para el
-- backend con service_role; los usuarios solo pueden marcar como leídas.
-- =====================================================================
CREATE POLICY "notificaciones_select_propio_o_admin" ON public.notificaciones
  FOR SELECT TO authenticated
  USING (destinatario_id = auth.uid() OR public.es_admin());

CREATE POLICY "notificaciones_update_propio" ON public.notificaciones
  FOR UPDATE TO authenticated
  USING (destinatario_id = auth.uid() OR public.es_admin())
  WITH CHECK (destinatario_id = auth.uid() OR public.es_admin());

CREATE POLICY "notificaciones_insert_admin" ON public.notificaciones
  FOR INSERT TO authenticated
  WITH CHECK (public.es_admin());

CREATE POLICY "notificaciones_delete_propio_o_admin" ON public.notificaciones
  FOR DELETE TO authenticated
  USING (destinatario_id = auth.uid() OR public.es_admin());
