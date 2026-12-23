import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import { limiteApi } from './middlewares/rateLimit.js';
import { rotaNaoEncontrada, errorHandler } from './middlewares/errorHandler.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.corsOrigins, maxAge: 600 }));
app.use(express.json({ limit: '50kb' }));

app.get('/health', (req, res) => res.json({ ok: true }));
app.use('/api', limiteApi);
app.use('/api/auth', authRoutes);
app.use(rotaNaoEncontrada);
app.use(errorHandler);

export default app;
