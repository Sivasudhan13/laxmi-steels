import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, logout, getMe, updatePassword } from '../controllers/authController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/login', loginLimiter, login);
router.post('/logout', logout);
router.get('/me', protectAdmin, getMe);
router.put('/password', protectAdmin, updatePassword);

export default router;
