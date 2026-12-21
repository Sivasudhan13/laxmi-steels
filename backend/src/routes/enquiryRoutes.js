import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  createEnquiry,
  getEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
  downloadEnquiryPdf,
} from '../controllers/enquiryController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = Router();

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, message: 'Too many enquiries submitted. Please wait a few minutes.' },
});

router.post('/', enquiryLimiter, createEnquiry);
router.get('/', protectAdmin, getEnquiries);
router.get('/:id', protectAdmin, getEnquiryById);
router.put('/:id', protectAdmin, updateEnquiry);
router.delete('/:id', protectAdmin, deleteEnquiry);
router.get('/:id/pdf', protectAdmin, downloadEnquiryPdf);

export default router;
