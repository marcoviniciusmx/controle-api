# PROGRESSO
Tarefa: Projeto Controle — concurso Abacatão (DevClub), 2 repos: controle-api + controle-frontend

## Decisões fechadas (grooming, 22/12/2026)
- Nome: **Controle** (front na Vercel, API Node/Express + WebSocket real no Railway).
- Conceito: hub — celular vira controle de apresentação (slides) E de jogo (nave espacial, inclinar = virar).
- Salas com papéis: apresentador (tela grande) e jogador (celular). Multiusuário.
- Banco: Supabase completo (auth, sessões, eventos, histórico).
- Segurança: login completo (email/senha, Argon2id), rate-limit de login (máx. 3 tentativas por janela, depois bloqueio temporário), nenhuma chave/credencial fora do `.env`.
- Design: skill `taste-skill` (Node 22+, já instalada em `.claude/skills/taste-skill/`), linguagem simples, mobile-first.
- Referência de arquitetura: `ra-aluguel-roupa` (Express CJS, helmet, cors, rateLimit, controllers/services/repositories, React 19 + Vite 8 + Tailwind 4).

## Direção criativa aprovada (TILT)
- Conceito: inclinar o celular → a tela reage (giroscópio real via WebSocket).
- Abertura: tela escura, nome do produto, celular surge, mensagem "Seu celular agora é seu controle", demonstração do gesto.
- Visual: dark mode, azul elétrico + ciano, sem gradiente roxo, sem emojis em títulos, sem 3 cards idênticos, sem números inventados.
- Landing cinematográfica (hero interativo, máscaras de texto, reveal no scroll); telas internas limpas: toast no canto superior direito, skeleton, accordion, dropdown, menu kebab, confirmação de exclusão, sem parallax/marquee/magnético/spotlight.
- Acessibilidade: WCAG 2.2 AA, `prefers-reduced-motion`, menu hambúrguer, breadcrumb, animações não escondem conteúdo.

## Etapas
- [x] 1. Levantamento: Node v26.15.0, pastas, zips de referência, imagem, skills
- [x] 2. Grooming (grill-me): decisões acima
- [x] 3. Estrutura: `controle-api/` + `controle-frontend/` (package.json, .env.example, .gitignore, README)
- [x] 4. API: servidor Express + WebSocket (salas, papéis, giroscópio, toques), auth Argon2id + rate-limit — testada com curl (health 200, auth 401)
- [x] 5. Front: telas (landing cinematográfica, login, sala, apresentador, jogador), design system
- [x] 6. Reorganização inspirada no EmDiaPay (ver abaixo)
- [x] 7. Primeira versão da sala (substituída: a inclinação chegava zerada à tela)

## Novo plano (24/12/2026)
Meta: publicar até 25/01/2027 e postar no concurso antes da seleção de fevereiro.

Decisões que substituem as anteriores: entrada por QR Code sem conta; 1 celular
nos slides e até 4 no jogo; conta opcional (ranking, histórico e PDFs); visual
de console de videogame, com as telas do Stitch em `reference/`.

- [ ] 1. Provar o uau  ← ATUAL
  - [x] 1.1. Sala por QR Code, sem login, com reconexão
  - [x] 1.2. Inclinação corrigida e calibrada, em pé e deitado
  - [x] 1.3. Testes da API, do movimento e de ponta a ponta com sensor simulado
  - [ ] 1.4. Publicar API (Railway) e front (Vercel)
  - [ ] 1.5. Testar em celular real, na rede móvel
- [x] 2. Telas no Stitch (21 telas)
- [ ] 3. Sistema visual e jornada
- [ ] 4. Apresentação: exemplos, gesto, laser, cronômetro, notas e PDF
- [ ] 5. Jogo: naves, ondas, chefe, som
- [ ] 6. Conta: cadastro, ranking, histórico e PDFs salvos
- [ ] 7. Qualidade: acessibilidade, segurança e aparelhos diferentes
- [ ] 8. Concurso: README, vídeo e postagem

## Reorganização inspirada no EmDiaPay (23/12/2026)
- EmDiaPay: raiz sem Git, dois repos separados (`EmDiaPay-api` e `EmDiaPay-frontend`), docs do projeto inteiro dentro da API, `src/app.js` + `src/server.js`, `domain/` + `lib/` + `jobs/`, front com `layouts/`, `context/`, `pages/` agrupadas por área e `docs/CONVENTIONS.md` em cada repo.
- Controle hoje: um único Git na raiz, `src/index.js` com Express + WebSocket juntos, pastas `constants/`, `repositories/`, `validators/` ainda vazias, front sem `layouts/` nem `context/`.
- Concluída em 23/12/2026: 2 repos criados (`controle-api`, `controle-frontend`), raiz sem Git, `app.js`/`server.js`, `domain/` + `lib/`, `layouts/` + `context/`, `pages/` por área, docs dentro da API. Testes da API 5/5 e build do front conferidos.
  - [x] 6.1. Decidir: dividir em 2 (api + frontend, como EmDiaPay)
  - [x] 6.2. API: separar `app.js` (rotas/middlewares) de `server.js` (HTTP + WebSocket), mover `utils/` para `lib/`, criar `domain/` para regras de sala/papel/giroscópio
  - [x] 6.3. Front: criar `layouts/` (público), `context/` (auth), agrupar `pages/` por área (public, auth, app)
  - [x] 6.4. Docs: `docs/CONVENTIONS.md` em cada repo, README de cada projeto, `PROGRESSO.md` dentro da API
  - [x] 6.5. Conferir: testes da API + build do front após cada mudança
