import { Router } from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import { createReview, listReviews } from '../controllers/review.controller.js';

const router = Router();
router.get('/', listReviews);
router.post('/', authRequired, requireRole('client'), createReview);

export default router;
