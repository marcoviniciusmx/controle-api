import { Router } from 'express';
import { limiteLogin, limiteCadastro } from '../middlewares/rateLimit.js';
import { cadastrar, login, eu } from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

router.post('/cadastro', limiteCadastro, cadastrar);
router.post('/login', limiteLogin, login);
router.get('/eu', requireAuth, eu);

export default router;
