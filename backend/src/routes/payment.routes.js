import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { listMyPayments, getReceipt } from '../controllers/payment.controller.js';

const router = Router();
router.use(authRequired);
router.get('/', listMyPayments);
router.get('/:id/receipt', getReceipt);

export default router;
