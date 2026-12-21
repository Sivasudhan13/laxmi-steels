import mongoose from 'mongoose';

const websiteContentSchema = new mongoose.Schema(
  {
    hero: {
      heading: {
        type: String,
        default: 'Architectural Steel Craftsmanship for Modern Living',
      },
      subheading: {
        type: String,
        default: 'INTERIOR & EXTERIOR DESIGN SOLUTIONS',
      },
      description: {
        type: String,
        default:
          'Bespoke stainless steel railings, designer gates, architectural facades, and custom fabrication engineered for enduring elegance.',
      },
      primaryCtaText: { type: String, default: 'Explore Catalogue' },
      secondaryCtaText: { type: String, default: 'Request Quotation' },
      heroImages: [{ type: String }],
    },
    promotionalBanner: {
      enabled: { type: Boolean, default: false },
      text: { type: String, default: '' },
      link: { type: String, default: '/products' },
    },
    whyChooseUs: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        icon: { type: String, default: 'ShieldCheck' },
      },
    ],
    footer: {
      description: {
        type: String,
        default:
          'Precision architectural steel fabrication for residential and commercial spaces.',
      },
      copyrightText: {
        type: String,
        default: '© LEXMI STEELS. All rights reserved.',
      },
    },
    seo: {
      title: {
        type: String,
        default: 'LEXMI STEELS | Luxury Interior & Exterior Architectural Steel',
      },
      description: {
        type: String,
        default:
          'Custom stainless steel railings, architectural gates, glass balustrades, pergolas, and bespoke interior & exterior steel fabrication.',
      },
      ogImage: { type: String, default: '' },
      keywords: {
        type: String,
        default:
          'architectural steel, stainless steel railings, luxury gates, interior steel design, exterior steel fabrication',
      },
    },
    statistics: {
      yearsExperience: { type: Number, default: 0 },
      completedProjects: { type: Number, default: 0 },
      happyCustomers: { type: Number, default: 0 },
      designVarieties: { type: Number, default: 0 },
      customerReviews: { type: Number, default: 0 },
      residentialProjects: { type: Number, default: 0 },
      commercialProjects: { type: Number, default: 0 },
      showStatistics: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export default mongoose.model('WebsiteContent', websiteContentSchema);
