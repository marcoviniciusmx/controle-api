export function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (err?.name === 'ZodError') {
    return res.status(400).json({ erro: 'Dados inválidos.', detalhes: err.issues });
  }
  const status = err.statusCode || 500;
  const mensagem = err.message || 'Erro interno do servidor.';
  if (status >= 500) console.error('[erro]', err);
  res.status(status).json({ erro: mensagem });
}
