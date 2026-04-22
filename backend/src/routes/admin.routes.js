import { Router } from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import {
  analytics,
  listUsers,
  setUserStatus,
  listVerifications,
  reviewVerification,
  listDisputes,
  resolveDispute,
} from '../controllers/admin.controller.js';

const router = Router();
router.use(authRequired, requireRole('admin'));

router.get('/analytics', analytics);
router.get('/users', listUsers);
router.patch('/users/:id/status', setUserStatus);
router.get('/verifications', listVerifications);
router.post('/verifications/:id/review', reviewVerification);
router.get('/disputes', listDisputes);
router.post('/disputes/:id/resolve', resolveDispute);

export default router;
