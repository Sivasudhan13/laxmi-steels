import mongoose from 'mongoose';

const companySettingsSchema = new mongoose.Schema(
  {
    companyName: { type: String, default: 'LEXMI STEELS', trim: true },
    tagline: {
      type: String,
      default: 'Architectural Interior & Exterior Steel Solutions',
      trim: true,
    },
    logo: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    description: { type: String, default: '' },
    aboutUs: {
      intro: { type: String, default: '' },
      story: { type: String, default: '' },
      experience: { type: String, default: '' },
      mission: { type: String, default: '' },
      vision: { type: String, default: '' },
      expertise: { type: String, default: '' },
      qualityStandards: { type: String, default: '' },
      materialsAndTech: { type: String, default: '' },
      whyChooseUs: { type: String, default: '' },
      companyImage: { type: String, default: '' },
      teamImages: [{ type: String }],
    },
    phone: { type: String, default: '' },
    whatsapp: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    businessHours: { type: String, default: '' },
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    googleMapsUrl: { type: String, default: '' },
    googleMapsEmbedUrl: { type: String, default: '' },
    quotationDefaults: {
      termsAndConditions: {
        type: String,
        default:
          '1. All prices are indicative until final site measurement and design approval.\n2. Standard delivery & installation timeline applies after order confirmation.\n3. Quotation is valid for 15 days from the date of issue.',
      },
      defaultTaxRate: { type: Number, default: 18 },
      currencySymbol: { type: String, default: '₹' },
    },
  },
  { timestamps: true }
);

export default mongoose.model('CompanySettings', companySettingsSchema);
