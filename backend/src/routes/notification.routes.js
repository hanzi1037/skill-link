import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { listMine, markRead } from '../controllers/notification.controller.js';

const router = Router();
router.use(authRequired);
router.get('/', listMine);
router.post('/read-all', markRead);

export default router;
