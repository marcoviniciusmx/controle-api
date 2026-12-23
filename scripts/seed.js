import 'dotenv/config';
import argon2 from 'argon2';
import { createClient } from '@supabase/supabase-js';

// Cria o usuário de teste: teste@exemplo.com / teste1234
// Uso: npm run db:seed (precisa de SUPABASE_URL e SUPABASE_SECRET_KEY no .env)

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SECRET_KEY;

if (!url || !serviceKey) {
  console.error('Defina SUPABASE_URL e SUPABASE_SECRET_KEY no .env');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const email = 'teste@exemplo.com';
const senha = 'teste1234';

let usuarioId;

const { data: existentes, error: erroBusca } = await supabase.auth.admin.listUsers();
if (erroBusca) {
  console.error('Falha ao buscar usuários:', erroBusca.message);
  process.exit(1);
}
const existente = existentes.users.find((u) => u.email === email);

if (existente) {
  usuarioId = existente.id;
  console.log('Usuário já existe, reaproveitando:', email);
} else {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
    user_metadata: { nome: 'Usuário de Teste' },
  });
  if (error) {
    console.error('Falha ao criar usuário:', error.message);
    process.exit(1);
  }
  usuarioId = data.user.id;
}

const hash = await argon2.hash(senha, {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
});

const { error: erroPerfil } = await supabase.from('perfis').upsert({
  id: usuarioId,
  nome: 'Usuário de Teste',
  email,
  senha_hash: hash,
});

if (erroPerfil) {
  console.error('Falha ao criar perfil:', erroPerfil.message);
  process.exit(1);
}

console.log(`Usuário de teste criado: ${email} / ${senha}`);
