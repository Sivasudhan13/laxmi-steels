import { Router } from 'express';
import {
  getReviews,
  createPublicReview,
  createAdminReview,
  updateReview,
  deleteReview,
} from '../controllers/reviewController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', getReviews);
router.post('/', createPublicReview);
router.post('/admin', protectAdmin, createAdminReview);
router.put('/:id', protectAdmin, updateReview);
router.delete('/:id', protectAdmin, deleteReview);

export default router;
