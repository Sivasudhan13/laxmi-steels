import Customer from '../models/Customer.js';
import Enquiry from '../models/Enquiry.js';
import Quotation from '../models/Quotation.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

export const getCustomers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 15, search } = req.query;
  const filter = {};
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { phone: regex }, { email: regex }, { city: regex }];
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [customers, total] = await Promise.all([
    Customer.find(filter).sort({ lastEnquiryAt: -1, createdAt: -1 }).skip(skip).limit(limitNum),
    Customer.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: customers,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  });
});

export const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) throw new AppError('Customer not found.', 404);

  const [enquiries, quotations] = await Promise.all([
    Enquiry.find({ customer: customer._id }).sort({ createdAt: -1 }),
    Quotation.find({ customer: customer._id }).sort({ createdAt: -1 }),
  ]);

  res.json({
    success: true,
    data: {
      customer,
      enquiries,
      quotations,
    },
  });
});

export const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!customer) throw new AppError('Customer not found.', 404);
  res.json({ success: true, data: customer });
});
