import mongoose from 'mongoose';

export const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Site Visit Scheduled',
  'Measurement Pending',
  'Quotation Preparing',
  'Quotation Sent',
  'Negotiation',
  'Confirmed',
  'Work In Progress',
  'Completed',
  'Cancelled',
];

const enquiryItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    productSnapshot: {
      name: { type: String, required: true },
      slug: { type: String, default: '' },
      sku: { type: String, default: '' },
      categoryName: { type: String, default: '' },
      image: { type: String, default: '' },
      pricingMethod: { type: String, default: 'sqft' },
      pricePerSqft: { type: Number, default: 0 },
      startingPrice: { type: Number, default: 0 },
    },
    widthFeet: { type: Number, default: 0, min: 0 },
    widthInches: { type: Number, default: 0, min: 0 },
    heightFeet: { type: Number, default: 0, min: 0 },
    heightInches: { type: Number, default: 0, min: 0 },
    areaSqft: { type: Number, default: 0, min: 0 },
    quantity: { type: Number, default: 1, min: 1 },
    materialPreference: { type: String, trim: true, default: '' },
    finishPreference: { type: String, trim: true, default: '' },
    colorPreference: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    estimatedAmount: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const enquirySchema = new mongoose.Schema(
  {
    enquiryId: { type: String, required: true, unique: true, index: true },
    enquiryType: {
      type: String,
      enum: ['single', 'cart', 'general'],
      default: 'single',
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
      installationLocation: { type: String, default: '' },
    },
    items: [enquiryItemSchema],
    totalAreaSqft: { type: Number, default: 0, min: 0 },
    totalEstimatedAmount: { type: Number, default: 0, min: 0 },
    referenceImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    additionalRequirements: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: 'New',
      index: true,
    },
    internalNotes: { type: String, trim: true, default: '' },
    assignedTo: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

enquirySchema.index({ createdAt: -1 });

export default mongoose.model('Enquiry', enquirySchema);
