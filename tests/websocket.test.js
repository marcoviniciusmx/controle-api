import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { setTimeout as esperar } from 'node:timers/promises';
import WebSocket from 'ws';
import { CODIGO_ENCERRADA, iniciarWebSocket } from '../src/websocket/server.js';
import { env } from '../src/config/env.js';

const ESPERA_MS = 80;

/** Cliente de teste: guarda o que chega e permite aguardar uma mensagem. */
async function conectar(porta, opcoes) {
  const ws = new WebSocket(`ws://127.0.0.1:${porta}/ws`, opcoes);
  const recebidas = [];
  ws.on('message', (texto) => recebidas.push(JSON.parse(texto.toString())));
  await new Promise((resolve, reject) => {
    ws.once('open', resolve);
    ws.once('error', reject);
  });
  return {
    ws,
    recebidas,
    enviar: (tipo, dados) => ws.send(JSON.stringify({ tipo, dados })),
    async receber(tipo) {
      for (let i = 0; i < 200; i += 1) {
        const indice = recebidas.findIndex((m) => m.tipo === tipo);
        if (indice >= 0) return recebidas.splice(indice, 1)[0].dados;
        await esperar(5);
      }
      throw new Error(`Não recebeu "${tipo}". Chegou: ${JSON.stringify(recebidas)}`);
    },
  };
}

describe('Salas por WebSocket', () => {
  let servidor;
  let wss;
  let porta;
  let clientes;

  const abrir = async (opcoes) => {
    const cliente = await conectar(porta, opcoes);
    clientes.push(cliente);
    return cliente;
  };

  const abrirSala = async () => {
    const tela = await abrir();
    tela.enviar('criar-sala');
    return { tela, sala: await tela.receber('sala-pronta') };
  };

  const entrar = async (codigo, chave) => {
    const celular = await abrir();
    celular.enviar('entrar', { codigo, chave });
    return { celular, vaga: await celular.receber('entrou') };
  };

  beforeEach(async () => {
    clientes = [];
    servidor = createServer();
    wss = iniciarWebSocket(servidor, { esperaJogadorMs: ESPERA_MS, esperaTelaMs: ESPERA_MS });
    await new Promise((resolve) => servidor.listen(0, resolve));
    porta = servidor.address().port;
  });

  afterEach(async () => {
    for (const { ws } of clientes) ws.terminate();
    await new Promise((resolve) => wss.close(resolve));
    await new Promise((resolve) => servidor.close(resolve));
  });

  it('entrega à tela os ângulos enviados pelo celular', async () => {
    const { tela, sala } = await abrirSala();
    const { celular, vaga } = await entrar(sala.codigo);
    assert.equal(vaga.numero, 1);
    assert.deepEqual(await tela.receber('jogador-entrou'), { numero: 1 });

    celular.enviar('movimento', { x: 23.5, y: -7 });
    assert.deepEqual(await tela.receber('movimento'), { x: 23.5, y: -7, numero: 1 });

    celular.enviar('botao', { nome: 'atirar', pressionado: true });
    assert.deepEqual(await tela.receber('botao'), { nome: 'atirar', pressionado: true, numero: 1 });
  });

  it('gera um código legível e aceita minúsculas', async () => {
    const { sala } = await abrirSala();
    assert.match(sala.codigo, /^[A-HJKMNP-Z2-9]{4}$/);
    const { vaga } = await entrar(` ${sala.codigo.toLowerCase()} `);
    assert.equal(vaga.codigo, sala.codigo);
  });

  it('aceita quatro celulares e recusa o quinto', async () => {
    const { sala } = await abrirSala();
    for (const numero of [1, 2, 3, 4]) {
      assert.equal((await entrar(sala.codigo)).vaga.numero, numero);
    }
    const quinto = await abrir();
    quinto.enviar('entrar', { codigo: sala.codigo });
    assert.deepEqual(await quinto.receber('erro'), { codigo: 'sala-cheia' });
  });

  it('avisa quando a sala não existe', async () => {
    const celular = await abrir();
    celular.enviar('entrar', { codigo: 'ZZZZ' });
    assert.deepEqual(await celular.receber('erro'), { codigo: 'sala-inexistente' });
  });

  it('devolve o mesmo lugar ao celular que reconecta', async () => {
    const { tela, sala } = await abrirSala();
    const { celular, vaga } = await entrar(sala.codigo);
    await entrar(sala.codigo);
    celular.ws.close();
    assert.deepEqual(await tela.receber('jogador-caiu'), { numero: 1 });

    const volta = await entrar(sala.codigo, vaga.chave);
    assert.equal(volta.vaga.numero, 1);
    await esperar(ESPERA_MS * 2);
    assert.ok(!tela.recebidas.some((m) => m.tipo === 'jogador-saiu'));
  });

  it('libera o lugar de quem não volta', async () => {
    const { tela, sala } = await abrirSala();
    const { celular } = await entrar(sala.codigo);
    celular.ws.close();
    assert.deepEqual(await tela.receber('jogador-saiu'), { numero: 1 });
    assert.equal((await entrar(sala.codigo)).vaga.numero, 1);
  });

  it('deixa a tela retomar a sala só com o segredo certo', async () => {
    const { tela, sala } = await abrirSala();
    await entrar(sala.codigo);

    const intruso = await abrir();
    intruso.enviar('retomar-sala', { codigo: sala.codigo, segredo: 'errado' });
    assert.deepEqual(await intruso.receber('erro'), { codigo: 'sala-inexistente' });

    tela.ws.close();
    const nova = await abrir();
    nova.enviar('retomar-sala', { codigo: sala.codigo, segredo: sala.segredo });
    const retomada = await nova.receber('sala-pronta');
    assert.deepEqual(retomada.jogadores, [{ numero: 1, conectado: true }]);
  });

  it('encerra a sala quando a tela não volta', async () => {
    const { tela, sala } = await abrirSala();
    const { celular } = await entrar(sala.codigo);
    const fechamento = new Promise((resolve) => celular.ws.once('close', resolve));
    tela.ws.close();
    await celular.receber('tela-caiu');
    assert.deepEqual(await celular.receber('erro'), { codigo: 'sala-encerrada' });
    assert.equal(await fechamento, CODIGO_ENCERRADA);
  });

  it('ignora mensagens inválidas sem derrubar a conexão', async () => {
    const { tela, sala } = await abrirSala();
    const { celular } = await entrar(sala.codigo);
    celular.ws.send('isto não é json');
    celular.ws.send('null');
    celular.enviar('constructor', {});
    celular.enviar('movimento', { x: 'abc', y: 0 });
    celular.enviar('movimento', { x: 9999, y: 0 });
    celular.enviar('movimento', { x: 1, y: 2 });
    assert.deepEqual(await tela.receber('movimento'), { x: 1, y: 2, numero: 1 });
  });

  it('não mistura salas diferentes', async () => {
    const a = await abrirSala();
    const b = await abrirSala();
    const { celular } = await entrar(a.sala.codigo);
    celular.enviar('movimento', { x: 5, y: 5 });
    await a.tela.receber('movimento');
    assert.ok(!b.tela.recebidas.some((m) => m.tipo === 'movimento'));
  });

  it('descarta o excesso de mensagens', async () => {
    const { tela, sala } = await abrirSala();
    const { celular } = await entrar(sala.codigo);
    for (let i = 0; i < 500; i += 1) celular.enviar('movimento', { x: 1, y: 1 });
    await esperar(200);
    const total = tela.recebidas.filter((m) => m.tipo === 'movimento').length;
    assert.ok(total > 0 && total <= 180, `passaram ${total}`);
  });

  it('em produção, recusa origens fora da lista', async () => {
    const original = env.nodeEnv;
    env.nodeEnv = 'production';
    try {
      await assert.rejects(abrir({ origin: 'https://site-estranho.com' }));
      await abrir({ origin: env.corsOrigins[0] });
    } finally {
      env.nodeEnv = original;
    }
  });
});
