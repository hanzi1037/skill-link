import { Router } from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import {
  createOrder,
  confirmPayment,
  deliverOrder,
  approveOrder,
  openDispute,
  listMyOrders,
  getOrder,
} from '../controllers/order.controller.js';

const router = Router();

router.use(authRequired);
router.get('/', listMyOrders);
router.post('/', requireRole('client'), createOrder);
router.get('/:id', getOrder);
router.post('/:id/confirm-payment', requireRole('client'), confirmPayment);
router.post('/:id/deliver', requireRole('student'), deliverOrder);
router.post('/:id/approve', requireRole('client'), approveOrder);
router.post('/:id/dispute', openDispute);

export default router;
