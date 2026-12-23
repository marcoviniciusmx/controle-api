# Segurança — Controle

Data da pesquisa: 22/12/2026

## Fontes
- OWASP Top 10:2025 — https://owasp.org/www-project-top-ten/
- Avisos oficiais da stack: Express, React, Vite, Tailwind CSS, Supabase, Node.js
- Auditoria de dependências: `npm audit` (rodar antes de publicar)

## Regras aplicadas
- Nunca usar `admin` na URL — proteção vem do servidor, não do nome da rota.
- O servidor valida login e permissão em **toda** requisição protegida (middleware `requireAuth` + `requireRole`).
- Senhas: nunca em texto puro nem criptografia reversível. Argon2id, mínimo 19 MiB (19456), 2 iterações, paralelismo 1.
- Todo texto do usuário é não confiável: validar no servidor (Zod), usar consultas parametrizadas (Supabase) e escapar na hora de exibir.
- Erro para o usuário: mensagem genérica. Log: erro completo, sem senhas, tokens ou dados pessoais desnecessários.
- Chaves de API só no servidor, em variáveis de ambiente ou cofre. Nunca no Git nem no front.
- HTTPS, limite de tentativas de login (rate-limit), backup e dependências atualizadas.

## Pendente
- [ ] Rodar `npm audit` antes de publicar (API e front-end)
- [ ] Confirmar RLS habilitado nas tabelas do Supabase
- [ ] Revisar permissões de CORS em produção (apenas a URL do front)
