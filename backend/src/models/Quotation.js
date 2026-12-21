import mongoose from 'mongoose';

export const QUOTATION_STATUSES = [
  'Draft',
  'Sent',
  'Accepted',
  'Rejected',
  'Expired',
];

const quotationItemSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    material: { type: String, trim: true, default: '' },
    finish: { type: String, trim: true, default: '' },
    areaSqft: { type: Number, default: 0, min: 0 },
    quantity: { type: Number, default: 1, min: 1 },
    ratePerSqft: { type: Number, default: 0, min: 0 },
    unitPrice: { type: Number, default: 0, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const quotationSchema = new mongoose.Schema(
  {
    quotationNumber: { type: String, required: true, unique: true, index: true },
    enquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enquiry',
      default: null,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    customerSnapshot: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      whatsapp: { type: String, default: '' },
      email: { type: String, default: '' },
      address: { type: String, default: '' },
    },
    items: {
      type: [quotationItemSchema],
      validate: [(v) => v.length > 0, 'At least one quotation item is required'],
    },
    charges: {
      subtotal: { type: Number, required: true, min: 0 },
      designCharges: { type: Number, default: 0, min: 0 },
      installationCharges: { type: Number, default: 0, min: 0 },
      transportCharges: { type: Number, default: 0, min: 0 },
      additionalCharges: { type: Number, default: 0, min: 0 },
      discount: { type: Number, default: 0, min: 0 },
      taxRate: { type: Number, default: 0, min: 0 },
      taxAmount: { type: Number, default: 0, min: 0 },
      finalAmount: { type: Number, required: true, min: 0 },
    },
    termsAndConditions: { type: String, default: '' },
    validityDate: { type: Date, required: true },
    status: {
      type: String,
      enum: QUOTATION_STATUSES,
      default: 'Draft',
      index: true,
    },
    notes: { type: String, trim: true, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

quotationSchema.index({ createdAt: -1 });

export default mongoose.model('Quotation', quotationSchema);
