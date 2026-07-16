
-- Extensiones
create extension if not exists "uuid-ossp";
create extension if not exists vector;

-- Tipos enumerados
create type rol_usuario as enum ('empresa', 'builder', 'admin');
create type estado_diagnostico as enum ('en_progreso', 'completado', 'abandonado');
create type estado_solicitud as enum ('recibido', 'en_revision', 'asignado', 'en_progreso', 'entregado', 'cancelado');
create type estado_builder as enum ('invitado', 'pendiente_revision', 'aprobado', 'rechazado', 'suspendido');
create type tipo_solucion as enum ('chatbot', 'automatizacion', 'dashboard', 'landing_page', 'crm', 'otra');

-- ============ PERFILES ============
create table public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  rol rol_usuario not null default 'empresa',
  nombre_completo text not null,
  nombre_empresa text,
  sector text,
  tamano_empresa text,
  telefono text,
  pais text default 'Perú',
  avatar_url text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
grant select, insert, update, delete on public.perfiles to authenticated;
grant all on public.perfiles to service_role;
alter table public.perfiles enable row level security;

-- Función security-definer para consultar el rol sin recursión RLS
create or replace function public.tiene_rol(_user_id uuid, _rol rol_usuario)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.perfiles where id = _user_id and rol = _rol)
$$;

create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.tiene_rol(auth.uid(), 'admin')
$$;

create policy "perfiles_select_propio" on public.perfiles for select to authenticated using (auth.uid() = id);
create policy "perfiles_update_propio" on public.perfiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "perfiles_insert_propio" on public.perfiles for insert to authenticated with check (auth.uid() = id);
create policy "perfiles_admin_all" on public.perfiles for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- Trigger: crear perfil al registrar usuario
create or replace function public.manejar_nuevo_usuario()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.perfiles (id, nombre_completo, rol)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nombre_completo', new.email, ''),
    'empresa'
  );
  return new;
end;
$$;

create trigger al_crear_usuario
  after insert on auth.users
  for each row execute procedure public.manejar_nuevo_usuario();

-- Trigger genérico para actualizado_en
create or replace function public.set_actualizado_en()
returns trigger language plpgsql as $$
begin new.actualizado_en = now(); return new; end;
$$;

create trigger perfiles_set_actualizado before update on public.perfiles
  for each row execute function public.set_actualizado_en();

-- ============ PROBLEMAS ============
create table public.problemas (
  id uuid primary key default uuid_generate_v4(),
  empresa_id uuid not null references public.perfiles(id) on delete cascade,
  titulo text,
  descripcion_original text not null,
  categoria text,
  resumen_ia text,
  hoja_de_ruta_ia text,
  estado estado_diagnostico not null default 'en_progreso',
  creado_en timestamptz not null default now(),
  completado_en timestamptz
);
grant select, insert, update, delete on public.problemas to authenticated;
grant all on public.problemas to service_role;
alter table public.problemas enable row level security;
create policy "problemas_empresa_propio" on public.problemas for all to authenticated
  using (auth.uid() = empresa_id) with check (auth.uid() = empresa_id);
create policy "problemas_admin_all" on public.problemas for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- ============ MENSAJES DIAGNÓSTICO ============
create table public.mensajes_diagnostico (
  id uuid primary key default uuid_generate_v4(),
  problema_id uuid not null references public.problemas(id) on delete cascade,
  emisor text not null check (emisor in ('empresa', 'ia')),
  contenido text not null,
  creado_en timestamptz not null default now()
);
grant select, insert, update, delete on public.mensajes_diagnostico to authenticated;
grant all on public.mensajes_diagnostico to service_role;
alter table public.mensajes_diagnostico enable row level security;
create policy "mensajes_diag_propietario" on public.mensajes_diagnostico for all to authenticated
  using (exists (select 1 from public.problemas p where p.id = problema_id and p.empresa_id = auth.uid()))
  with check (exists (select 1 from public.problemas p where p.id = problema_id and p.empresa_id = auth.uid()));
create policy "mensajes_diag_admin" on public.mensajes_diagnostico for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- ============ SOLUCIONES RECOMENDADAS ============
create table public.soluciones_recomendadas (
  id uuid primary key default uuid_generate_v4(),
  problema_id uuid not null references public.problemas(id) on delete cascade,
  tipo tipo_solucion not null,
  titulo text not null,
  descripcion text not null,
  prioridad int not null default 1,
  seleccionada boolean not null default false,
  creado_en timestamptz not null default now()
);
grant select, insert, update, delete on public.soluciones_recomendadas to authenticated;
grant all on public.soluciones_recomendadas to service_role;
alter table public.soluciones_recomendadas enable row level security;
create policy "soluciones_propietario" on public.soluciones_recomendadas for all to authenticated
  using (exists (select 1 from public.problemas p where p.id = problema_id and p.empresa_id = auth.uid()))
  with check (exists (select 1 from public.problemas p where p.id = problema_id and p.empresa_id = auth.uid()));
create policy "soluciones_admin" on public.soluciones_recomendadas for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- ============ CHATBOTS ============
create table public.chatbots (
  id uuid primary key default uuid_generate_v4(),
  empresa_id uuid not null references public.perfiles(id) on delete cascade,
  problema_id uuid references public.problemas(id) on delete set null,
  nombre text not null,
  prompt_sistema text not null,
  tono text default 'cercano y profesional',
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);
grant select, insert, update, delete on public.chatbots to authenticated;
grant select on public.chatbots to anon;
grant all on public.chatbots to service_role;
alter table public.chatbots enable row level security;
create policy "chatbots_empresa" on public.chatbots for all to authenticated
  using (auth.uid() = empresa_id) with check (auth.uid() = empresa_id);
create policy "chatbots_admin" on public.chatbots for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
-- Los chatbots activos pueden ser leídos públicamente (para el widget embebible)
create policy "chatbots_publico_lectura" on public.chatbots for select to anon
  using (activo = true);

-- ============ CHATBOT MENSAJES ============
create table public.chatbot_mensajes (
  id uuid primary key default uuid_generate_v4(),
  chatbot_id uuid not null references public.chatbots(id) on delete cascade,
  emisor text not null check (emisor in ('visitante', 'chatbot')),
  contenido text not null,
  creado_en timestamptz not null default now()
);
grant select, insert on public.chatbot_mensajes to anon;
grant select, insert, update, delete on public.chatbot_mensajes to authenticated;
grant all on public.chatbot_mensajes to service_role;
alter table public.chatbot_mensajes enable row level security;
-- Cualquier visitante puede insertar mensajes en chatbots activos
create policy "chatbot_msg_anon_insert" on public.chatbot_mensajes for insert to anon
  with check (exists (select 1 from public.chatbots c where c.id = chatbot_id and c.activo = true));
create policy "chatbot_msg_auth_insert" on public.chatbot_mensajes for insert to authenticated
  with check (exists (select 1 from public.chatbots c where c.id = chatbot_id and c.activo = true));
-- El propietario del chatbot puede leer los mensajes
create policy "chatbot_msg_dueno" on public.chatbot_mensajes for select to authenticated
  using (exists (select 1 from public.chatbots c where c.id = chatbot_id and c.empresa_id = auth.uid()));
create policy "chatbot_msg_admin" on public.chatbot_mensajes for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- ============ BUILDERS ============
create table public.builders (
  id uuid primary key references public.perfiles(id) on delete cascade,
  estado estado_builder not null default 'invitado',
  habilidades text[],
  portafolio_url text,
  motivacion text,
  resultado_reto text,
  puntaje_reto int,
  invitado_por uuid references public.perfiles(id),
  aprobado_en timestamptz,
  creado_en timestamptz not null default now()
);
grant select, insert, update, delete on public.builders to authenticated;
grant all on public.builders to service_role;
alter table public.builders enable row level security;
create policy "builders_propio_select" on public.builders for select to authenticated using (auth.uid() = id);
create policy "builders_propio_update" on public.builders for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "builders_admin" on public.builders for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- ============ SOLICITUDES PERSONALIZADAS ============
create table public.solicitudes_personalizadas (
  id uuid primary key default uuid_generate_v4(),
  empresa_id uuid not null references public.perfiles(id) on delete cascade,
  problema_id uuid references public.problemas(id) on delete set null,
  solucion_id uuid references public.soluciones_recomendadas(id) on delete set null,
  descripcion text not null,
  presupuesto_estimado numeric,
  estado estado_solicitud not null default 'recibido',
  creado_en timestamptz not null default now()
);
grant select, insert, update, delete on public.solicitudes_personalizadas to authenticated;
grant all on public.solicitudes_personalizadas to service_role;
alter table public.solicitudes_personalizadas enable row level security;
create policy "solicitudes_empresa" on public.solicitudes_personalizadas for all to authenticated
  using (auth.uid() = empresa_id) with check (auth.uid() = empresa_id);
create policy "solicitudes_admin" on public.solicitudes_personalizadas for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- ============ PROYECTOS ============
create table public.proyectos (
  id uuid primary key default uuid_generate_v4(),
  solicitud_id uuid not null references public.solicitudes_personalizadas(id) on delete cascade,
  builder_id uuid references public.builders(id) on delete set null,
  estado estado_solicitud not null default 'asignado',
  fecha_limite date,
  notas_admin text,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
grant select, insert, update, delete on public.proyectos to authenticated;
grant all on public.proyectos to service_role;
alter table public.proyectos enable row level security;
create policy "proyectos_builder_asignado" on public.proyectos for select to authenticated
  using (builder_id = auth.uid());
create policy "proyectos_empresa_dueña" on public.proyectos for select to authenticated
  using (exists (select 1 from public.solicitudes_personalizadas s where s.id = solicitud_id and s.empresa_id = auth.uid()));
create policy "proyectos_admin" on public.proyectos for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

create trigger proyectos_set_actualizado before update on public.proyectos
  for each row execute function public.set_actualizado_en();

-- ============ BASE CONOCIMIENTO (RAG) ============
create table public.base_conocimiento (
  id uuid primary key default uuid_generate_v4(),
  categoria text not null,
  problema_patron text not null,
  solucion_patron text not null,
  sector text,
  veces_reutilizado int not null default 0,
  embedding vector(1536),
  creado_en timestamptz not null default now()
);
grant select, insert, update, delete on public.base_conocimiento to authenticated;
grant all on public.base_conocimiento to service_role;
alter table public.base_conocimiento enable row level security;
create index base_conocimiento_embedding_idx on public.base_conocimiento
  using ivfflat (embedding vector_cosine_ops) with (lists = 100);
create policy "base_conocimiento_admin" on public.base_conocimiento for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- ============ EVENTOS ANALÍTICA ============
create table public.eventos_analitica (
  id uuid primary key default uuid_generate_v4(),
  usuario_id uuid references public.perfiles(id) on delete set null,
  tipo_evento text not null,
  metadata jsonb,
  creado_en timestamptz not null default now()
);
grant select, insert on public.eventos_analitica to authenticated;
grant insert on public.eventos_analitica to anon;
grant all on public.eventos_analitica to service_role;
alter table public.eventos_analitica enable row level security;
create policy "eventos_insert_auth" on public.eventos_analitica for insert to authenticated
  with check (usuario_id is null or usuario_id = auth.uid());
create policy "eventos_insert_anon" on public.eventos_analitica for insert to anon
  with check (usuario_id is null);
create policy "eventos_admin" on public.eventos_analitica for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- ============ NOTIFICACIONES ============
create table public.notificaciones (
  id uuid primary key default uuid_generate_v4(),
  destinatario_id uuid not null references public.perfiles(id) on delete cascade,
  titulo text not null,
  mensaje text not null,
  leida boolean not null default false,
  creado_en timestamptz not null default now()
);
grant select, insert, update, delete on public.notificaciones to authenticated;
grant all on public.notificaciones to service_role;
alter table public.notificaciones enable row level security;
create policy "notificaciones_destinatario" on public.notificaciones for all to authenticated
  using (auth.uid() = destinatario_id) with check (auth.uid() = destinatario_id);
create policy "notificaciones_admin" on public.notificaciones for all to authenticated
  using (public.es_admin()) with check (public.es_admin());

-- Índices útiles
create index problemas_empresa_idx on public.problemas(empresa_id);
create index mensajes_diag_problema_idx on public.mensajes_diagnostico(problema_id);
create index soluciones_problema_idx on public.soluciones_recomendadas(problema_id);
create index chatbots_empresa_idx on public.chatbots(empresa_id);
create index chatbot_msg_chatbot_idx on public.chatbot_mensajes(chatbot_id);
create index solicitudes_empresa_idx on public.solicitudes_personalizadas(empresa_id);
create index proyectos_solicitud_idx on public.proyectos(solicitud_id);
create index proyectos_builder_idx on public.proyectos(builder_id);
create index notificaciones_dest_idx on public.notificaciones(destinatario_id);
create index eventos_usuario_idx on public.eventos_analitica(usuario_id);
