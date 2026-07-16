
-- Fijar search_path en la función de trigger
create or replace function public.set_actualizado_en()
returns trigger
language plpgsql
set search_path = public
as $$
begin new.actualizado_en = now(); return new; end;
$$;

-- Revocar EXECUTE público en funciones SECURITY DEFINER
revoke execute on function public.tiene_rol(uuid, rol_usuario) from public, anon, authenticated;
revoke execute on function public.es_admin() from public, anon, authenticated;
revoke execute on function public.manejar_nuevo_usuario() from public, anon, authenticated;
revoke execute on function public.set_actualizado_en() from public, anon, authenticated;
