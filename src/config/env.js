import 'dotenv/config';

const obrigatorias = ['PORT', 'JWT_SECRET', 'SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY'];

for (const chave of obrigatorias) {
  if (!process.env[chave]) {
    console.warn(`[env] Variável ausente: ${chave} (ver .env.example)`);
  }
}

// O Render define RENDER=true. Assim a API publicada nunca roda sem as proteções,
// mesmo que alguém esqueça o NODE_ENV.
const render = Boolean(process.env.RENDER);
const producao = render || process.env.NODE_ENV?.trim() === 'production';

if (producao && !process.env.JWT_SECRET) {
  throw new Error('[env] JWT_SECRET é obrigatória em produção.');
}

export const env = {
  render,
  producao,
  port: Number(process.env.PORT || 4000),
  jwtSecret: process.env.JWT_SECRET || 'dev-only-troque-em-producao',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((v) => v.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabasePublishableKey: process.env.SUPABASE_PUBLISHABLE_KEY || '',
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY || '',
};
