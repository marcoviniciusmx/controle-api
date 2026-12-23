import argon2 from 'argon2';
import { z } from 'zod';
import { getSupabase } from '../config/supabase.js';
import { assinarToken } from '../lib/token.js';
import { AppError } from '../lib/AppError.js';

const esquemaLogin = z.object({
  email: z.string().trim().email().max(254),
  senha: z.string().trim().min(6).max(72),
});

const esquemaCadastro = z.object({
  nome: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  senha: z.string().trim().min(8).max(72),
});

export async function cadastrar(req, res, next) {
  try {
    const dados = esquemaCadastro.parse(req.body);
    const supabase = getSupabase();
    if (!supabase) throw new AppError('Banco não configurado.', 503);

    const { data, error } = await supabase.auth.signUp({
      email: dados.email,
      password: dados.senha,
      options: { data: { nome: dados.nome } },
    });
    if (error) throw new AppError('Não foi possível criar a conta. Tente novamente.', 400);
    if (!data.user) throw new AppError('Não foi possível criar a conta. Tente novamente.', 400);

    const hash = await argon2.hash(dados.senha, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });
    await supabase.from('perfis').upsert({
      id: data.user.id,
      nome: dados.nome,
      email: dados.email,
      senha_hash: hash,
    });

    res.status(201).json({ mensagem: 'Conta criada. Verifique seu e-mail.' });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const dados = esquemaLogin.parse(req.body);
    const supabase = getSupabase();
    if (!supabase) throw new AppError('Banco não configurado.', 503);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: dados.email,
      password: dados.senha,
    });
    if (error) throw new AppError('E-mail ou senha inválidos.', 401);

    const token = assinarToken({ sub: data.user.id, email: data.user.email });
    res.json({ token, usuario: { id: data.user.id, email: data.user.email } });
  } catch (err) {
    next(err);
  }
}

export function eu(req, res) {
  res.json({ usuario: req.usuario });
}
