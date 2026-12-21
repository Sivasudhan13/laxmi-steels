import mongoose from 'mongoose';
import slugify from 'slugify';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    sku: { type: String, required: true, unique: true, trim: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    designType: { type: String, trim: true, default: 'Architectural Custom' },
    shortDescription: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    materials: [{ type: String, trim: true }],
    finishes: [{ type: String, trim: true }],
    colorOptions: [{ type: String, trim: true }],
    specifications: [
      {
        label: { type: String, trim: true },
        value: { type: String, trim: true },
      },
    ],
    suitableApplications: [{ type: String, trim: true }],
    installationInfo: { type: String, trim: true, default: '' },
    maintenanceInfo: { type: String, trim: true, default: '' },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        alt: { type: String, default: '' },
      },
    ],
    pricingConfig: {
      method: {
        type: String,
        enum: ['sqft', 'quantity', 'custom'],
        default: 'sqft',
      },
      pricePerSqft: { type: Number, default: 0, min: 0 },
      startingPrice: { type: Number, default: 0, min: 0 },
      minimumCharge: { type: Number, default: 0, min: 0 },
      additionalMaterialCharge: { type: Number, default: 0, min: 0 },
      designCharge: { type: Number, default: 0, min: 0 },
      installationCharge: { type: Number, default: 0, min: 0 },
      showPrice: { type: Boolean, default: true },
    },
    isFeatured: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isPublished: { type: Boolean, default: true, index: true },
    availability: {
      type: String,
      enum: ['Made to Order', 'In Stock', 'Custom Fabrication'],
      default: 'Made to Order',
    },
    viewCount: { type: Number, default: 0 },
    enquiryCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.pre('validate', function (next) {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

productSchema.index({ name: 'text', shortDescription: 'text', description: 'text', materials: 'text' });

export default mongoose.model('Product', productSchema);
