import mongoose from 'mongoose';

export const PAYMENT_STATUSES = ['Unpaid', 'Partially Paid', 'Paid', 'Cancelled'];
export const PAYMENT_METHODS = ['UPI', 'Bank Transfer', 'Cash', 'Card', 'Cheque'];

const invoiceItemSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    hsnCode: { type: String, trim: true, default: '7308' },
    areaSqft: { type: Number, default: 0, min: 0 },
    quantity: { type: Number, default: 1, min: 1 },
    ratePerSqft: { type: Number, default: 0, min: 0 },
    unitPrice: { type: Number, default: 0, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    quotation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quotation',
      default: null,
    },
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
      gstin: { type: String, default: '' },
    },
    items: {
      type: [invoiceItemSchema],
      validate: [(v) => v.length > 0, 'At least one invoice item is required'],
    },
    charges: {
      subtotal: { type: Number, required: true, min: 0 },
      designCharges: { type: Number, default: 0, min: 0 },
      installationCharges: { type: Number, default: 0, min: 0 },
      transportCharges: { type: Number, default: 0, min: 0 },
      additionalCharges: { type: Number, default: 0, min: 0 },
      discount: { type: Number, default: 0, min: 0 },
      taxRate: { type: Number, default: 18, min: 0 },
      taxAmount: { type: Number, default: 0, min: 0 },
      grandTotal: { type: Number, required: true, min: 0 },
    },
    payment: {
      paidAmount: { type: Number, default: 0, min: 0 },
      balanceDue: { type: Number, default: 0, min: 0 },
      paymentStatus: {
        type: String,
        enum: PAYMENT_STATUSES,
        default: 'Unpaid',
        index: true,
      },
      paymentMethod: {
        type: String,
        enum: PAYMENT_METHODS,
        default: 'UPI',
      },
      paymentDate: { type: Date },
      transactionRef: { type: String, trim: true, default: '' },
    },
    invoiceDate: { type: Date, default: Date.now },
    dueDate: { type: Date },
    termsAndConditions: { type: String, default: '' },
    notes: { type: String, trim: true, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

invoiceSchema.index({ createdAt: -1 });

export default mongoose.model('Invoice', invoiceSchema);
