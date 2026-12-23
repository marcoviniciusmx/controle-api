-- 001: tabela de perfis, ligada ao auth.users do Supabase.
-- A API faz upsert aqui após o signUp, com o hash Argon2id da senha.

create table if not exists public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null check (char_length(nome) >= 2 and char_length(nome) <= 80),
  email text not null unique,
  senha_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists perfis_email_idx on public.perfis (email);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists perfis_updated_at on public.perfis;
create trigger perfis_updated_at
  before update on public.perfis
  for each row execute function public.set_updated_at();
