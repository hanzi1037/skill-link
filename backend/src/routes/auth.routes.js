import { Router } from 'express';
import {
  register,
  login,
  me,
  verifyEmail,
  forgotPassword,
  resetPassword,
  resendVerification,
} from '../controllers/auth.controller.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerification);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', authRequired, me);

export default router;
