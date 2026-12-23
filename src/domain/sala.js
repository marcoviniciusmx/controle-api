// Regras de sala: papéis e validação de entrada.
// Sem dependência de Express ou WebSocket. Testável isolado.

export const PAPEIS = ['apresentador', 'jogador'];

export function validarEntradaSala(codigo, papel) {
  if (!codigo || typeof codigo !== 'string' || !codigo.trim()) {
    return 'Código da sala é obrigatório.';
  }
  if (!PAPEIS.includes(papel)) {
    return 'Papel inválido. Use apresentador ou jogador.';
  }
  return null;
}

export function criarSalaVazia() {
  return { apresentador: null, jogadores: new Map() };
}
