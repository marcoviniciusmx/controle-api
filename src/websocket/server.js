import { WebSocketServer } from 'ws';
import { env } from '../config/env.js';
import {
  buscarJogadorPorChave,
  chavesIguais,
  criarSala,
  gerarCodigo,
  normalizarCodigo,
  ocuparVaga,
} from '../domain/sala.js';
import { escreverMensagem, lerMensagem } from './mensagens.js';

// Fechamentos definitivos: o cliente não deve tentar reconectar.
export const CODIGO_SUBSTITUIDA = 4002;
export const CODIGO_ENCERRADA = 4004;

const PADROES = {
  esperaJogadorMs: 30_000, // tempo para o celular voltar e manter o lugar
  esperaTelaMs: 60_000, // tempo para a tela voltar e manter a sala
  batimentoMs: 15_000,
  mensagensPorSegundo: 90,
  maxSalas: 2_000,
  maxConexoesPorIp: 40, // uma turma inteira pode sair pelo mesmo IP
};

function enviar(ws, tipo, dados) {
  if (ws && ws.readyState === ws.OPEN) ws.send(escreverMensagem(tipo, dados));
}

function lerIp(req) {
  // Em produção há um proxy na frente (Railway); o último IP é o que ele anexou.
  const encaminhado = req.headers['x-forwarded-for'];
  if (env.nodeEnv === 'production' && encaminhado) return encaminhado.split(',').at(-1).trim();
  return req.socket.remoteAddress;
}

function origemPermitida(origem) {
  return env.nodeEnv !== 'production' || env.corsOrigins.includes(origem);
}

export function iniciarWebSocket(server, opcoes = {}) {
  const config = { ...PADROES, ...opcoes };
  // As salas vivem em memória: a API precisa rodar em uma única instância.
  const salas = new Map();
  const conexoesPorIp = new Map();

  const wss = new WebSocketServer({
    server,
    path: '/ws',
    maxPayload: 16 * 1024,
    verifyClient: ({ origin }) => origemPermitida(origin),
  });

  function encerrarSala(sala) {
    salas.delete(sala.codigo);
    clearTimeout(sala.espera);
    for (const jogador of sala.jogadores.values()) {
      clearTimeout(jogador.espera);
      enviar(jogador.conexao, 'erro', { codigo: 'sala-encerrada' });
      jogador.conexao?.close(CODIGO_ENCERRADA, 'Sala encerrada');
    }
  }

  function vincularTela(ws, sala) {
    clearTimeout(sala.espera);
    const anterior = sala.tela;
    sala.tela = ws;
    ws.papel = 'tela';
    ws.sala = sala;
    if (anterior && anterior !== ws) anterior.close(CODIGO_SUBSTITUIDA, 'Aberta em outra aba');

    const jogadores = [...sala.jogadores.values()].map((j) => ({
      numero: j.numero,
      conectado: Boolean(j.conexao),
    }));
    enviar(ws, 'sala-pronta', { codigo: sala.codigo, segredo: sala.segredo, jogadores });
    for (const jogador of sala.jogadores.values()) enviar(jogador.conexao, 'tela-voltou');
  }

  const tratadores = {
    'criar-sala'(ws) {
      if (salas.size >= config.maxSalas) {
        enviar(ws, 'erro', { codigo: 'servidor-cheio' });
        return;
      }
      let codigo = gerarCodigo();
      while (salas.has(codigo)) codigo = gerarCodigo();
      const sala = criarSala(codigo);
      salas.set(codigo, sala);
      vincularTela(ws, sala);
    },

    'retomar-sala'(ws, dados) {
      const sala = salas.get(normalizarCodigo(dados.codigo));
      if (!sala || !chavesIguais(sala.segredo, dados.segredo)) {
        enviar(ws, 'erro', { codigo: 'sala-inexistente' });
        return;
      }
      vincularTela(ws, sala);
    },

    entrar(ws, dados) {
      const sala = salas.get(normalizarCodigo(dados.codigo));
      if (!sala) {
        enviar(ws, 'erro', { codigo: 'sala-inexistente' });
        return;
      }
      const jogador = buscarJogadorPorChave(sala, dados.chave) ?? ocuparVaga(sala);
      if (!jogador) {
        enviar(ws, 'erro', { codigo: 'sala-cheia' });
        return;
      }
      clearTimeout(jogador.espera);
      const anterior = jogador.conexao;
      jogador.conexao = ws;
      ws.papel = 'celular';
      ws.sala = sala;
      ws.jogador = jogador;
      if (anterior) anterior.close(CODIGO_SUBSTITUIDA, 'Aberto em outra aba');

      enviar(ws, 'entrou', {
        codigo: sala.codigo,
        numero: jogador.numero,
        chave: jogador.chave,
        telaConectada: Boolean(sala.tela),
      });
      enviar(sala.tela, 'jogador-entrou', { numero: jogador.numero });
    },
  };

  function tratarMensagem(ws, { tipo, dados }) {
    // Movimento e botões só saem do celular e só chegam à tela da própria sala.
    if (tipo === 'movimento' || tipo === 'botao') {
      if (ws.papel === 'celular') enviar(ws.sala.tela, tipo, { ...dados, numero: ws.jogador.numero });
      return;
    }
    if (ws.papel) return; // já está em uma sala
    tratadores[tipo](ws, dados);
  }

  function tratarSaida(ws) {
    const { sala, jogador } = ws;
    if (!sala || !salas.has(sala.codigo)) return;

    if (ws.papel === 'tela' && sala.tela === ws) {
      sala.tela = null;
      for (const j of sala.jogadores.values()) enviar(j.conexao, 'tela-caiu');
      sala.espera = setTimeout(() => encerrarSala(sala), config.esperaTelaMs);
    }

    if (ws.papel === 'celular' && jogador.conexao === ws) {
      jogador.conexao = null;
      enviar(sala.tela, 'jogador-caiu', { numero: jogador.numero });
      jogador.espera = setTimeout(() => {
        sala.jogadores.delete(jogador.numero);
        enviar(sala.tela, 'jogador-saiu', { numero: jogador.numero });
      }, config.esperaJogadorMs);
    }
  }

  function dentroDoLimite(ws) {
    const agora = Date.now();
    if (agora - ws.janela.inicio >= 1000) ws.janela = { inicio: agora, total: 0 };
    ws.janela.total += 1;
    return ws.janela.total <= config.mensagensPorSegundo;
  }

  wss.on('connection', (ws, req) => {
    const ip = lerIp(req);
    const abertas = (conexoesPorIp.get(ip) ?? 0) + 1;
    conexoesPorIp.set(ip, abertas);

    ws.vivo = true;
    ws.janela = { inicio: Date.now(), total: 0 };
    ws.on('pong', () => {
      ws.vivo = true;
    });
    ws.on('error', () => ws.terminate());
    ws.on('close', () => {
      const restantes = conexoesPorIp.get(ip) - 1;
      if (restantes > 0) conexoesPorIp.set(ip, restantes);
      else conexoesPorIp.delete(ip);
      tratarSaida(ws);
    });

    if (abertas > config.maxConexoesPorIp) {
      ws.close(1013, 'Muitas conexões');
      return;
    }

    ws.on('message', (texto) => {
      if (!dentroDoLimite(ws)) return;
      const mensagem = lerMensagem(texto.toString());
      if (mensagem) tratarMensagem(ws, mensagem);
    });
  });

  // Descobre conexões mortas (celular sem sinal, aba suspensa).
  const batimento = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.vivo) {
        ws.terminate();
      } else {
        ws.vivo = false;
        ws.ping();
      }
    }
  }, config.batimentoMs);

  wss.on('close', () => {
    clearInterval(batimento);
    for (const sala of salas.values()) {
      clearTimeout(sala.espera);
      for (const jogador of sala.jogadores.values()) clearTimeout(jogador.espera);
    }
    salas.clear();
  });

  return wss;
}
