import { WebSocketServer } from 'ws';
import { env } from '../config/env.js';
import { verificarToken } from '../lib/token.js';
import { validarEntradaSala, criarSalaVazia } from '../domain/sala.js';

// Salas em memória: codigo -> { apresentador: ws|null, jogadores: Map<id, ws> }
const salas = new Map();

function enviar(ws, tipo, dados = {}) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify({ tipo, ...dados }));
  }
}

function transmitirParaSala(codigo, tipo, dados = {}, exceto) {
  const sala = salas.get(codigo);
  if (!sala) return;
  const destinatarios = [];
  if (sala.apresentador && sala.apresentador !== exceto) destinatarios.push(sala.apresentador);
  for (const jogador of sala.jogadores.values()) {
    if (jogador !== exceto) destinatarios.push(jogador);
  }
  for (const ws of destinatarios) enviar(ws, tipo, dados);
}

export function iniciarWebSocket(server) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const token = url.searchParams.get('token');
    try {
      ws.usuario = verificarToken(token);
    } catch {
      ws.close(4001, 'Token inválido');
      return;
    }

    ws.on('message', (raw) => {
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }
      tratarMensagem(ws, msg);
    });

    ws.on('close', () => {
      if (ws.sala) sairDaSala(ws);
    });
  });

  return wss;
}

function tratarMensagem(ws, msg) {
  if (msg.tipo === 'entrar-sala') {
    const { codigo, papel } = msg;
    const erro = validarEntradaSala(codigo, papel);
    if (erro) {
      enviar(ws, 'erro', { mensagem: erro });
      return;
    }
    ws.sala = codigo;
    ws.papel = papel;
    if (!salas.has(codigo)) salas.set(codigo, criarSalaVazia());
    const sala = salas.get(codigo);
    if (papel === 'apresentador') {
      sala.apresentador = ws;
      enviar(ws, 'sala-pronta', { papel, codigo });
      transmitirParaSala(codigo, 'apresentador-conectou', {}, ws);
    } else {
      sala.jogadores.set(ws, ws);
      enviar(ws, 'sala-pronta', { papel, codigo });
      transmitirParaSala(codigo, 'jogador-entrou', { total: sala.jogadores.size }, ws);
    }
    return;
  }

  if (msg.tipo === 'giroscopio' && ws.sala) {
    transmitirParaSala(ws.sala, 'giroscopio', { de: ws.papel, ...msg.dados }, ws);
    return;
  }

  if (msg.tipo === 'toque' && ws.sala) {
    transmitirParaSala(ws.sala, 'toque', { de: ws.papel, ...msg.dados }, ws);
  }
}

function sairDaSala(ws) {
  const sala = salas.get(ws.sala);
  if (!sala) return;
  if (ws.papel === 'apresentador') {
    sala.apresentador = null;
    transmitirParaSala(ws.sala, 'apresentador-saiu', {}, ws);
  } else {
    sala.jogadores.delete(ws);
    transmitirParaSala(ws.sala, 'jogador-saiu', { total: sala.jogadores.size }, ws);
  }
  if (!sala.apresentador && sala.jogadores.size === 0) salas.delete(ws.sala);
  ws.sala = null;
}
