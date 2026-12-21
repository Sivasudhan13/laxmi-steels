import Enquiry from '../models/Enquiry.js';
import Customer from '../models/Customer.js';
import Product from '../models/Product.js';
import CompanySettings from '../models/CompanySettings.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { enquirySchema } from '../validators/schemas.js';
import { generateReferenceId } from '../utils/idGenerator.js';
import { logActivity } from '../utils/activityLogger.js';
import { generateEnquiryPDF } from '../services/pdfService.js';

export const createEnquiry = asyncHandler(async (req, res) => {
  const parsed = enquirySchema.parse(req.body);

  // Upsert customer by phone
  let customer = await Customer.findOne({ phone: parsed.customer.phone });
  if (!customer) {
    customer = await Customer.create({
      name: parsed.customer.name,
      phone: parsed.customer.phone,
      whatsapp: parsed.customer.whatsapp || parsed.customer.phone,
      email: parsed.customer.email,
      address: parsed.customer.address,
      totalEnquiries: 1,
      lastEnquiryAt: new Date(),
    });
  } else {
    customer.name = parsed.customer.name || customer.name;
    if (parsed.customer.email) customer.email = parsed.customer.email;
    if (parsed.customer.whatsapp) customer.whatsapp = parsed.customer.whatsapp;
    if (parsed.customer.address) customer.address = parsed.customer.address;
    customer.totalEnquiries += 1;
    customer.lastEnquiryAt = new Date();
    await customer.save();
  }

  const totalAreaSqft = parsed.items.reduce((sum, item) => sum + Number(item.areaSqft || 0), 0);
  const totalEstimatedAmount = parsed.items.reduce(
    (sum, item) => sum + Number(item.estimatedAmount || 0),
    0
  );

  const enquiry = await Enquiry.create({
    enquiryId: generateReferenceId('LS-ENQ'),
    enquiryType: parsed.enquiryType,
    customer: customer._id,
    customerSnapshot: parsed.customer,
    items: parsed.items,
    totalAreaSqft,
    totalEstimatedAmount,
    referenceImage: parsed.referenceImage || { url: '', publicId: '' },
    additionalRequirements: parsed.additionalRequirements,
    status: 'New',
  });

  // Increment enquiryCount on referenced products
  const productIds = parsed.items.map((i) => i.product).filter(Boolean);
  if (productIds.length > 0) {
    Product.updateMany({ _id: { $in: productIds } }, { $inc: { enquiryCount: 1 } }).catch(() => {});
  }

  // Build Business Owner WhatsApp Notification URL
  const company = await CompanySettings.findOne();
  const ownerWa = (company?.whatsapp || '').replace(/[^\d]/g, '');
  let whatsappUrl = null;
  if (ownerWa) {
    const itemLines =
      enquiry.items.length > 0
        ? enquiry.items
            .map(
              (item, idx) =>
                `${idx + 1}. ${item.productSnapshot?.name} | Area: ${item.areaSqft || 0} sq.ft | Qty: ${item.quantity || 1}${
                  item.materialPreference ? ` | Material: ${item.materialPreference}` : ''
                }${item.finishPreference ? ` | Finish: ${item.finishPreference}` : ''}`
            )
            .join('\n')
        : 'General Project Consultation';

    const msg = [
      `*NEW ENQUIRY – ${company?.companyName || 'LEXMI STEELS'}*`,
      `Ref ID: ${enquiry.enquiryId}`,
      `Name: ${enquiry.customerSnapshot.name}`,
      `Phone: ${enquiry.customerSnapshot.phone}`,
      enquiry.customerSnapshot.installationLocation
        ? `Location: ${enquiry.customerSnapshot.installationLocation}`
        : null,
      `\n*Items:*\n${itemLines}`,
      enquiry.totalEstimatedAmount > 0
        ? `\nIndicative Est: Rs. ${enquiry.totalEstimatedAmount.toLocaleString('en-IN')}`
        : null,
      enquiry.additionalRequirements
        ? `\nNotes: ${enquiry.additionalRequirements}`
        : null,
    ]
      .filter(Boolean)
      .join('\n');

    whatsappUrl = `https://wa.me/${ownerWa}?text=${encodeURIComponent(msg)}`;
  }

  res.status(201).json({
    success: true,
    data: {
      _id: enquiry._id,
      enquiryId: enquiry.enquiryId,
      status: enquiry.status,
      createdAt: enquiry.createdAt,
      whatsappUrl,
    },
    message: 'Your enquiry has been submitted successfully.',
  });
});

export const getEnquiries = asyncHandler(async (req, res) => {
  const { page = 1, limit = 15, status, search, startDate, endDate } = req.query;

  const filter = {};
  if (status) filter.status = status;

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { enquiryId: regex },
      { 'customerSnapshot.name': regex },
      { 'customerSnapshot.phone': regex },
      { 'items.productSnapshot.name': regex },
    ];
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [enquiries, total] = await Promise.all([
    Enquiry.find(filter)
      .populate('customer', 'name phone email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Enquiry.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: enquiries,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  });
});

export const getEnquiryById = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id).populate('customer');
  if (!enquiry) throw new AppError('Enquiry not found.', 404);
  res.json({ success: true, data: enquiry });
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const { status, internalNotes, assignedTo } = req.body;
  const enquiry = await Enquiry.findByIdAndUpdate(
    req.params.id,
    {
      ...(status !== undefined && { status }),
      ...(internalNotes !== undefined && { internalNotes }),
      ...(assignedTo !== undefined && { assignedTo }),
    },
    { new: true, runValidators: true }
  );

  if (!enquiry) throw new AppError('Enquiry not found.', 404);

  await logActivity({
    action: 'UPDATE',
    entityType: 'Enquiry',
    entityId: enquiry.enquiryId,
    description: `Updated enquiry ${enquiry.enquiryId} status to "${enquiry.status}"`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, data: enquiry });
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) throw new AppError('Enquiry not found.', 404);

  await logActivity({
    action: 'DELETE',
    entityType: 'Enquiry',
    entityId: enquiry.enquiryId,
    description: `Deleted enquiry ${enquiry.enquiryId}`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, message: 'Enquiry deleted.' });
});

export const downloadEnquiryPdf = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id);
  if (!enquiry) throw new AppError('Enquiry not found.', 404);

  const company = await CompanySettings.findOne();
  const pdfBuffer = await generateEnquiryPDF(enquiry, company);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=${enquiry.enquiryId}.pdf`
  );
  res.send(pdfBuffer);
});
