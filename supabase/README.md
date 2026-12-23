# Supabase

## Como subir as migrations

Opção 1, pelo painel (mais simples):
1. Abra o projeto no Supabase, vá em **SQL Editor**.
2. Cole o conteúdo de `migrations/001_create_perfis.sql` e rode.
3. Cole o conteúdo de `migrations/002_perfis_rls.sql` e rode.

Opção 2, pela CLI:
```bash
npx supabase link --project-ref <ref-do-projeto>
npx supabase db push
```

## Usuário de teste

Depois das migrations, com `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` no `.env`:

```bash
npm run db:seed
```

Cria `teste@exemplo.com` / `teste1234` e o perfil correspondente.

## Tabelas

- `public.perfis`: id (uuid, ligado a `auth.users`), nome, email, senha_hash (Argon2id), created_at, updated_at. RLS ativa: cada usuário só acessa o próprio perfil.
