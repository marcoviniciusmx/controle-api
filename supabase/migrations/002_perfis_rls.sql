-- 002: RLS na tabela perfis. Cada usuário só vê e edita o próprio perfil.
-- A API usa a service role (que ignora RLS) no cadastro e no login.

alter table public.perfis enable row level security;

drop policy if exists "ver proprio perfil" on public.perfis;
create policy "ver proprio perfil"
  on public.perfis for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "criar proprio perfil" on public.perfis;
create policy "criar proprio perfil"
  on public.perfis for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "editar proprio perfil" on public.perfis;
create policy "editar proprio perfil"
  on public.perfis for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
