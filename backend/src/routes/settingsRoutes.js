import { Router } from 'express';
import {
  getCompanySettings,
  updateCompanySettings,
  getWebsiteContent,
  updateWebsiteContent,
  getStatistics,
  updateStatistics,
} from '../controllers/settingsController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/company', getCompanySettings);
router.put('/company', protectAdmin, updateCompanySettings);

router.get('/content', getWebsiteContent);
router.put('/content', protectAdmin, updateWebsiteContent);

router.get('/statistics', getStatistics);
router.put('/statistics', protectAdmin, updateStatistics);

export default router;
