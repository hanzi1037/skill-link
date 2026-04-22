import { Router } from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';
import { upload } from '../utils/upload.js';
import {
  getProfile,
  updateMe,
  uploadVerification,
  searchFreelancers,
} from '../controllers/user.controller.js';

const router = Router();

router.get('/search', searchFreelancers);
router.get('/:id', getProfile);
router.patch('/me', authRequired, updateMe);
router.post(
  '/me/verification',
  authRequired,
  requireRole('student'),
  upload.single('idCard'),
  uploadVerification
);

export default router;
