-- 003: permissões explícitas da tabela perfis.
-- Sem grant, até a service_role (que ignora RLS) recebe "permission denied".

grant select, insert, update on public.perfis to authenticated;
grant all on public.perfis to service_role;
