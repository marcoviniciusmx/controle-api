import { verificarToken } from '../lib/token.js';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ erro: 'Token ausente.' });
  try {
    req.usuario = verificarToken(token);
    return next();
  } catch {
    return res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.usuario) return res.status(401).json({ erro: 'Não autenticado.' });
    if (!roles.includes(req.usuario.role)) {
      return res.status(403).json({ erro: 'Permissão insuficiente.' });
    }
    return next();
  };
}
