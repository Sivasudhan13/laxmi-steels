import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    customerPhoto: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    reviewText: { type: String, required: true, trim: true },
    projectCategory: { type: String, trim: true, default: 'General' },
    reviewDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Hidden'],
      default: 'Pending',
      index: true,
    },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Review', reviewSchema);
