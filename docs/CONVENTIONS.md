# Convenções — controle-api

## Dono deste repositório

Lógica e backend: `src/` (app, server, config, controllers, domain, lib,
middlewares, routes, websocket), `supabase/` (migrações), `tests/`, `docs/`
(documentação do projeto inteiro: progresso, segurança, convenções).

Telas, visual e CSS **não** entram aqui — vão para `controle-frontend`.
A raiz do workspace não tem Git: só estes dois repos.

## Conventional Commits

Formato: `tipo(escopo): descrição curta` em português, no imperativo, sem ponto final.

| Tipo | Quando |
|---|---|
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `docs` | Só documentação |
| `refactor` | Mudança interna sem mudar comportamento |
| `test` | Adição ou ajuste de testes |
| `chore` | Config, dependências, arquivos de projeto |
| `style` | Formatação, lint (sem mudar lógica) |
| `perf` | Melhoria de desempenho |

Exemplos:

```
feat(auth): adicionar login com Argon2id
fix(websocket): validar papel antes de entrar na sala
docs(security): registrar regras OWASP Top 10:2025
test(api): cobrir token inválido em /api/auth/eu
chore(deps): atualizar express para 5.3.0
```

## Mini-commits em checkpoint

- Um commit por pequena mudança completa e conferida — nunca um commit gigante.
- Checkpoint = quando algo foi adicionado, alterado, deletado ou concluído e já foi conferido (teste, `npm test`, curl).
- Se falhar, corrija e faça um novo commit; não acumule mudanças não testadas.
- Nunca commite `.env`, `node_modules/` ou `dist/` (já no `.gitignore`).
- Antes de commitar, confira `git status` e `git diff --stat`.
- Push ao fim de cada etapa.

## Fluxo

1. Faça a mudança pequena.
2. Confira (teste ou curl).
3. Commit Conventional.
4. Push para `main`.
