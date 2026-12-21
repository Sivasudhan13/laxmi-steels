import { Router } from 'express';
import { upload, storeUploadedImage } from '../middleware/upload.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { protectAdmin } from '../middleware/auth.js';

const router = Router();

// Public single reference image upload for enquiry forms
router.post(
  '/reference',
  upload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError('Image file is required.', 400);
    const result = await storeUploadedImage(req.file, 'lexmi-steels/enquiries');
    res.status(201).json({ success: true, data: result });
  })
);

// Admin multi-image upload
router.post(
  '/',
  protectAdmin,
  upload.array('images', 10),
  asyncHandler(async (req, res) => {
    if (!req.files || req.files.length === 0) {
      throw new AppError('At least one image file is required.', 400);
    }
    const folder = req.body.folder || 'lexmi-steels/general';
    const uploaded = await Promise.all(
      req.files.map((file) => storeUploadedImage(file, folder))
    );
    res.status(201).json({ success: true, data: uploaded });
  })
);

export default router;
