import { Router } from 'express';
import { getDashboardAnalytics } from '../controllers/dashboardController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = Router();
router.get('/analytics', protectAdmin, getDashboardAnalytics);

export default router;
