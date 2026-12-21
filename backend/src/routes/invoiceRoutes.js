import { Router } from 'express';
import {
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice,
  downloadInvoicePdf,
} from '../controllers/invoiceController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = Router();
router.use(protectAdmin);

router.post('/', createInvoice);
router.get('/', getInvoices);
router.get('/:id', getInvoiceById);
router.put('/:id', updateInvoice);
router.delete('/:id', deleteInvoice);
router.get('/:id/pdf', downloadInvoicePdf);

export default router;
