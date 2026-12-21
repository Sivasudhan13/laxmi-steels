import { Router } from 'express';
import { getCustomers, getCustomerById, updateCustomer } from '../controllers/customerController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = Router();
router.use(protectAdmin);

router.get('/', getCustomers);
router.get('/:id', getCustomerById);
router.put('/:id', updateCustomer);

export default router;
