import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    whatsapp: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    address: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    totalEnquiries: { type: Number, default: 0 },
    lastEnquiryAt: { type: Date },
  },
  { timestamps: true }
);

customerSchema.index({ phone: 1 }, { unique: true });

export default mongoose.model('Customer', customerSchema);
