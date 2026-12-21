import Quotation from '../models/Quotation.js';
import Enquiry from '../models/Enquiry.js';
import Customer from '../models/Customer.js';
import CompanySettings from '../models/CompanySettings.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { generateReferenceId } from '../utils/idGenerator.js';
import { logActivity } from '../utils/activityLogger.js';
import { generateQuotationPDF } from '../services/pdfService.js';

export const createQuotation = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  payload.quotationNumber = generateReferenceId('LS-QT');
  payload.createdBy = req.admin._id;

  // Ensure customer exists or link from enquiry
  if (!payload.customer && payload.enquiry) {
    const enq = await Enquiry.findById(payload.enquiry);
    if (enq) {
      payload.customer = enq.customer;
      payload.customerSnapshot = payload.customerSnapshot || enq.customerSnapshot;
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

  const quotation = await Quotation.create(payload);

  if (quotation.enquiry && quotation.status === 'Sent') {
    await Enquiry.findByIdAndUpdate(quotation.enquiry, { status: 'Quotation Sent' });
  } else if (quotation.enquiry) {
    await Enquiry.findByIdAndUpdate(quotation.enquiry, { status: 'Quotation Preparing' });
  }

  await logActivity({
    action: 'CREATE',
    entityType: 'Quotation',
    entityId: quotation.quotationNumber,
    description: `Created quotation ${quotation.quotationNumber} for ${quotation.customerSnapshot?.name}`,
    performedBy: req.admin._id,
  });

  res.status(201).json({ success: true, data: quotation });
});

export const getQuotations = asyncHandler(async (req, res) => {
  const { page = 1, limit = 15, status, search, enquiryId } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (enquiryId) filter.enquiry = enquiryId;
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { quotationNumber: regex },
      { 'customerSnapshot.name': regex },
      { 'customerSnapshot.phone': regex },
    ];
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [quotations, total] = await Promise.all([
    Quotation.find(filter)
      .populate('enquiry', 'enquiryId status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Quotation.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: quotations,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  });
});

export const getQuotationById = asyncHandler(async (req, res) => {
  const quotation = await Quotation.findById(req.params.id)
    .populate('enquiry')
    .populate('customer');
  if (!quotation) throw new AppError('Quotation not found.', 404);
  res.json({ success: true, data: quotation });
});

export const updateQuotation = asyncHandler(async (req, res) => {
  const quotation = await Quotation.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!quotation) throw new AppError('Quotation not found.', 404);

  if (quotation.enquiry && req.body.status === 'Sent') {
    await Enquiry.findByIdAndUpdate(quotation.enquiry, { status: 'Quotation Sent' });
  } else if (quotation.enquiry && req.body.status === 'Accepted') {
    await Enquiry.findByIdAndUpdate(quotation.enquiry, { status: 'Confirmed' });
  }

  await logActivity({
    action: 'UPDATE',
    entityType: 'Quotation',
    entityId: quotation.quotationNumber,
    description: `Updated quotation ${quotation.quotationNumber} (${quotation.status})`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, data: quotation });
});

export const deleteQuotation = asyncHandler(async (req, res) => {
  const quotation = await Quotation.findByIdAndDelete(req.params.id);
  if (!quotation) throw new AppError('Quotation not found.', 404);

  await logActivity({
    action: 'DELETE',
    entityType: 'Quotation',
    entityId: quotation.quotationNumber,
    description: `Deleted quotation ${quotation.quotationNumber}`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, message: 'Quotation deleted.' });
});

export const downloadQuotationPdf = asyncHandler(async (req, res) => {
  const quotation = await Quotation.findById(req.params.id);
  if (!quotation) throw new AppError('Quotation not found.', 404);

  const company = await CompanySettings.findOne();
  const pdfBuffer = await generateQuotationPDF(quotation, company);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=${quotation.quotationNumber}.pdf`
  );
  res.send(pdfBuffer);
});
