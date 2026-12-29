# Controle API

Back-end do Controle: Node.js + Express + WebSocket. Salas com papéis
(apresentador e jogador), giroscópio em tempo real, login com Argon2id e
Supabase para dados.

## Como rodar

```bash
npm install
cp .env.example .env   # preencha as chaves
npm run dev
```

## Estrutura

- `src/app.js` — app Express (middlewares, rotas, erros).
- `src/server.js` — servidor HTTP + WebSocket.
- `src/config/` — ambiente e cliente Supabase.
- `src/controllers/` — handlers das rotas.
- `src/domain/` — regras de negócio (salas, papéis).
- `src/lib/` — token JWT e erros.
- `src/middlewares/` — auth, rate limit, tratamento de erros.
- `src/routes/` — rotas por recurso.
- `src/websocket/` — salas em memória e eventos de giroscópio e toque.
- `supabase/migrations/` — migrações do banco.
- `tests/` — testes com `node:test`.

## Testes

```bash
npm test
```

## Rotas

- `GET /health` — status.
- `POST /api/auth/cadastro` — criar conta.
- `POST /api/auth/login` — entrar.
- `GET /api/auth/eu` — usuário logado (Bearer token).
- `ws://host/ws` — sala em tempo real, sem login. Mensagens `{ tipo, dados }`,
  descritas em `src/websocket/mensagens.js`.

As salas ficam em memória: rode a API em **uma única instância**. Em produção,
defina `NODE_ENV=production` e `CORS_ORIGINS` com a URL do front; o WebSocket
recusa outras origens.
