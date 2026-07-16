
create schema if not exists extensions;
grant usage on schema extensions to postgres, anon, authenticated, service_role;
alter extension "uuid-ossp" set schema extensions;
alter extension vector set schema extensions;
