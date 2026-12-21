import { Router } from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
} from '../controllers/categoryController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', getCategories);
router.post('/', protectAdmin, createCategory);
router.put('/reorder', protectAdmin, reorderCategories);
router.put('/:id', protectAdmin, updateCategory);
router.delete('/:id', protectAdmin, deleteCategory);

export default router;
