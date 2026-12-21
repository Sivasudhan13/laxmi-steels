import mongoose from 'mongoose';
import slugify from 'slugify';

export const PROJECT_CATEGORIES = [
  'Residential Interiors',
  'Residential Exteriors',
  'Staircase Projects',
  'Balcony Projects',
  'Gate Designs',
  'Commercial Projects',
  'Custom Steel Projects',
];

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    category: {
      type: String,
      enum: PROJECT_CATEGORIES,
      required: true,
      index: true,
    },
    description: { type: String, required: true, trim: true },
    beforeImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    afterImage: {
      url: { type: String, required: true },
      publicId: { type: String, default: '' },
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
        alt: { type: String, default: '' },
      },
    ],
    location: { type: String, trim: true, default: '' },
    materialsUsed: [{ type: String, trim: true }],
    completionDate: { type: Date },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

projectSchema.pre('validate', function (next) {
  if (this.title && (!this.slug || this.isModified('title'))) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

export default mongoose.model('Project', projectSchema);
