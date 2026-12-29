// Regras de sala: códigos, vagas e reconexão.
// Sem dependência de Express ou WebSocket. Testável isolado.

import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

export const MAX_JOGADORES = 4;
export const TAMANHO_CODIGO = 4;

// Sem 0/O, 1/I/L: a pessoa pode precisar ler o código na tela e digitar.
const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function gerarCodigo() {
  let codigo = '';
  for (let i = 0; i < TAMANHO_CODIGO; i += 1) codigo += ALFABETO[randomInt(ALFABETO.length)];
  return codigo;
}

export function gerarChave() {
  return randomBytes(24).toString('base64url');
}

export function normalizarCodigo(codigo) {
  return String(codigo).trim().toUpperCase();
}

export function chavesIguais(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export function criarSala(codigo) {
  return { codigo, segredo: gerarChave(), tela: null, jogadores: new Map() };
}

/** Menor número livre de 1 a MAX_JOGADORES, ou null se a sala está cheia. */
export function proximaVaga(sala) {
  for (let numero = 1; numero <= MAX_JOGADORES; numero += 1) {
    if (!sala.jogadores.has(numero)) return numero;
  }
  return null;
}

/** Ocupa uma vaga nova. Devolve o jogador, ou null se a sala está cheia. */
export function ocuparVaga(sala) {
  const numero = proximaVaga(sala);
  if (numero === null) return null;
  const jogador = { numero, chave: gerarChave(), conexao: null };
  sala.jogadores.set(numero, jogador);
  return jogador;
}

/** Encontra quem já tinha lugar na sala e está voltando. */
export function buscarJogadorPorChave(sala, chave) {
  if (!chave) return null;
  for (const jogador of sala.jogadores.values()) {
    if (chavesIguais(jogador.chave, chave)) return jogador;
  }
  return null;
}
