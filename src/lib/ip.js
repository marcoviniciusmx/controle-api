import { ipKeyGenerator } from 'express-rate-limit';
import { env } from '../config/env.js';

/**
 * IP de quem fez a requisição, para os limites de uso.
 *
 * No Render há a Cloudflare e um proxy interno na frente: o fim do
 * X-Forwarded-For é um IP interno, e o começo pode ser forjado. O
 * cf-connecting-ip é escrito pela Cloudflare. Em outros provedores com um
 * único proxy (Railway), vale o último IP do X-Forwarded-For.
 */
export function lerIp(req) {
  const daCloudflare = req.headers['cf-connecting-ip'];
  if (env.render && daCloudflare) return daCloudflare;

  const encaminhado = req.headers['x-forwarded-for'];
  if (env.producao && encaminhado) return encaminhado.split(',').at(-1).trim();

  return req.socket.remoteAddress ?? 'desconhecido';
}

/** Chave para o rate limit. Agrupa IPv6 por rede, senão bastaria trocar de endereço. */
export const chaveDeLimite = (req) => ipKeyGenerator(lerIp(req));
