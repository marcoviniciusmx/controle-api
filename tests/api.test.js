import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import express from 'express';
import authRoutes from '../src/routes/authRoutes.js';
import { errorHandler, rotaNaoEncontrada } from '../src/middlewares/errorHandler.js';
import { assinarToken } from '../src/lib/token.js';

function criarApp() {
  const app = express();
  app.use(express.json());
  app.get('/health', (req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRoutes);
  app.use(rotaNaoEncontrada);
  app.use(errorHandler);
  return app;
}

describe('API Controle', () => {
  let servidor;
  let base;

  before(async () => {
    servidor = createServer(criarApp());
    await new Promise((resolve) => servidor.listen(0, resolve));
    base = `http://127.0.0.1:${servidor.address().port}`;
  });

  after(() => servidor.close());

  it('GET /health responde ok', async () => {
    const res = await fetch(`${base}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  });

  it('GET /api/auth/eu sem token retorna 401', async () => {
    const res = await fetch(`${base}/api/auth/eu`);
    assert.equal(res.status, 401);
  });

  it('GET /api/auth/eu com token válido retorna 200', async () => {
    const token = assinarToken({ sub: 'teste', email: 'teste@exemplo.com' });
    const res = await fetch(`${base}/api/auth/eu`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(res.status, 200);
    const corpo = await res.json();
    assert.equal(corpo.usuario.email, 'teste@exemplo.com');
  });

  it('GET /api/auth/eu com token inválido retorna 401', async () => {
    const res = await fetch(`${base}/api/auth/eu`, {
      headers: { Authorization: 'Bearer invalido' },
    });
    assert.equal(res.status, 401);
  });

  it('POST /api/auth/login sem corpo retorna 400', async () => {
    const res = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 400);
  });
});
