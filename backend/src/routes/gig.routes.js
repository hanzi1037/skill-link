import { Router } from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import {
  createGig,
  listGigs,
  getGig,
  updateGig,
  deleteGig,
} from '../controllers/gig.controller.js';

const router = Router();

router.get('/', listGigs);
router.get('/:id', getGig);
router.post('/', authRequired, requireRole('student'), createGig);
router.patch('/:id', authRequired, updateGig);
router.delete('/:id', authRequired, deleteGig);

export default router;
