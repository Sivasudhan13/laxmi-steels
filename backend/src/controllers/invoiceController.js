import Invoice from '../models/Invoice.js';
import Customer from '../models/Customer.js';
import Quotation from '../models/Quotation.js';
import CompanySettings from '../models/CompanySettings.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { generateReferenceId } from '../utils/idGenerator.js';
import { logActivity } from '../utils/activityLogger.js';
import { generateInvoicePDF } from '../services/pdfService.js';

const computePaymentState = (grandTotal, paidAmount, currentStatus) => {
  if (currentStatus === 'Cancelled') {
    return { paidAmount: Number(paidAmount) || 0, balanceDue: 0, paymentStatus: 'Cancelled' };
  }
  const total = Math.max(0, Number(grandTotal) || 0);
  const paid = Math.max(0, Math.min(total, Number(paidAmount) || 0));
  const balanceDue = Math.max(0, total - paid);
  let paymentStatus = 'Unpaid';
  if (paid >= total && total > 0) paymentStatus = 'Paid';
  else if (paid > 0) paymentStatus = 'Partially Paid';
  return { paidAmount: paid, balanceDue, paymentStatus };
};

export const createInvoice = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  payload.invoiceNumber = generateReferenceId('LS-INV');
  payload.createdBy = req.admin._id;

  if (!payload.customer && payload.quotation) {
    const qt = await Quotation.findById(payload.quotation);
    if (qt) {
      payload.customer = qt.customer;
      payload.enquiry = qt.enquiry || null;
      payload.customerSnapshot = payload.customerSnapshot || qt.customerSnapshot;
    }
  }

  if (!payload.customer && payload.customerSnapshot?.phone) {
    let customer = await Customer.findOne({ phone: payload.customerSnapshot.phone });
    if (!customer) {
      customer = await Customer.create({
        name: payload.customerSnapshot.name,
        phone: payload.customerSnapshot.phone,
        whatsapp: payload.customerSnapshot.whatsapp || payload.customerSnapshot.phone,
        email: payload.customerSnapshot.email || '',
        address: payload.customerSnapshot.address || '',
      });
    }
    payload.customer = customer._id;
  }

  const grandTotal = payload.charges?.grandTotal || 0;
  const paidInput = payload.payment?.paidAmount || 0;
  const paymentState = computePaymentState(grandTotal, paidInput, payload.payment?.paymentStatus);

  payload.payment = {
    ...(payload.payment || {}),
    ...paymentState,
    ...(paymentState.paidAmount > 0 && !payload.payment?.paymentDate ? { paymentDate: new Date() } : {}),
  };

  const invoice = await Invoice.create(payload);

  if (invoice.quotation) {
    await Quotation.findByIdAndUpdate(invoice.quotation, { status: 'Accepted' });
  }

  await logActivity({
    action: 'CREATE',
    entityType: 'Invoice',
    entityId: invoice.invoiceNumber,
    description: `Created invoice ${invoice.invoiceNumber} for ${invoice.customerSnapshot?.name} (Rs. ${grandTotal})`,
    performedBy: req.admin._id,
  });

  res.status(201).json({ success: true, data: invoice });
});

export const getInvoices = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, paymentStatus, search } = req.query;
  const filter = {};
  if (paymentStatus) filter['payment.paymentStatus'] = paymentStatus;
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { invoiceNumber: regex },
      { 'customerSnapshot.name': regex },
      { 'customerSnapshot.phone': regex },
    ];
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [invoices, total, summaryAgg] = await Promise.all([
    Invoice.find(filter)
      .populate('quotation', 'quotationNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Invoice.countDocuments(filter),
    Invoice.aggregate([
      { $match: { 'payment.paymentStatus': { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalBilled: { $sum: '$charges.grandTotal' },
          totalCollected: { $sum: '$payment.paidAmount' },
          totalPending: { $sum: '$payment.balanceDue' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const summary = summaryAgg[0] || {
    totalBilled: 0,
    totalCollected: 0,
    totalPending: 0,
    count: 0,
  };

  res.json({
    success: true,
    data: invoices,
    summary,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  });
});

export const getInvoiceById = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
    .populate('quotation')
    .populate('customer');
  if (!invoice) throw new AppError('Invoice not found.', 404);
  res.json({ success: true, data: invoice });
});

export const updateInvoice = asyncHandler(async (req, res) => {
  const existing = await Invoice.findById(req.params.id);
  if (!existing) throw new AppError('Invoice not found.', 404);

  const updates = { ...req.body };
  const grandTotal = updates.charges?.grandTotal ?? existing.charges.grandTotal;
  const paidAmount = updates.payment?.paidAmount ?? existing.payment.paidAmount;
  const desiredStatus = updates.payment?.paymentStatus;

  const paymentState = computePaymentState(grandTotal, paidAmount, desiredStatus);
  updates.payment = {
    ...existing.payment.toObject(),
    ...(updates.payment || {}),
    ...paymentState,
  };

  const invoice = await Invoice.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  await logActivity({
    action: 'UPDATE',
    entityType: 'Invoice',
    entityId: invoice.invoiceNumber,
    description: `Updated invoice ${invoice.invoiceNumber} (${invoice.payment.paymentStatus})`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, data: invoice });
});

export const deleteInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findByIdAndDelete(req.params.id);
  if (!invoice) throw new AppError('Invoice not found.', 404);

  await logActivity({
    action: 'DELETE',
    entityType: 'Invoice',
    entityId: invoice.invoiceNumber,
    description: `Deleted invoice ${invoice.invoiceNumber}`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, message: 'Invoice deleted.' });
});

export const downloadInvoicePdf = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) throw new AppError('Invoice not found.', 404);

  const company = await CompanySettings.findOne();
  const pdfBuffer = await generateInvoicePDF(invoice, company);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}.pdf`);
  res.send(pdfBuffer);
});
