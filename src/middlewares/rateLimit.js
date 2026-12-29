import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { chaveDeLimite } from '../lib/ip.js';

export const limiteApi = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: chaveDeLimite,
  message: { erro: 'Muitas requisições. Tente novamente em instantes.' },
});

export const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: chaveDeLimite,
  skipSuccessfulRequests: true,
  message: { erro: 'Muitas tentativas de login. Aguarde 15 minutos e tente de novo.' },
});

export const limiteCadastro = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: chaveDeLimite,
  message: { erro: 'Muitas contas criadas. Tente novamente mais tarde.' },
});

export function corsOrigins() {
  return env.corsOrigins;
}
