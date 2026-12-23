import 'dotenv/config';

const obrigatorias = ['PORT', 'JWT_SECRET', 'SUPABASE_URL', 'SUPABASE_ANON_KEY'];

for (const chave of obrigatorias) {
  if (!process.env[chave]) {
    console.warn(`[env] Variável ausente: ${chave} (ver .env.example)`);
  }
}

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-troque-em-producao',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean),
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
};
