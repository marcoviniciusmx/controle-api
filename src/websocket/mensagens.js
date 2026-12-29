// Contrato das mensagens do WebSocket. Toda mensagem é { tipo, dados }.

import { z } from 'zod';

const codigo = z.string().trim().min(1).max(12);
const chave = z.string().min(1).max(64);
const graus = z.number().min(-180).max(180);

const esquemas = {
  // Tela (PC)
  'criar-sala': z.object({}),
  'retomar-sala': z.object({ codigo, segredo: chave }),
  // Celular
  entrar: z.object({ codigo, chave: chave.optional() }),
  // x: inclinação lateral, y: para frente e para trás. Em graus, já calibrados.
  movimento: z.object({ x: graus, y: graus }),
  botao: z.object({
    nome: z.enum(['confirmar', 'voltar', 'avancar', 'atirar', 'especial', 'laser', 'pausar']),
    pressionado: z.boolean(),
  }),
};

/** Lê o texto recebido. Devolve { tipo, dados } validado, ou null se for inválido. */
export function lerMensagem(texto) {
  let bruto;
  try {
    bruto = JSON.parse(texto);
  } catch {
    return null;
  }
  if (!bruto || typeof bruto !== 'object' || !Object.hasOwn(esquemas, bruto.tipo)) return null;
  const resultado = esquemas[bruto.tipo].safeParse(bruto.dados ?? {});
  return resultado.success ? { tipo: bruto.tipo, dados: resultado.data } : null;
}

export function escreverMensagem(tipo, dados = {}) {
  return JSON.stringify({ tipo, dados });
}
