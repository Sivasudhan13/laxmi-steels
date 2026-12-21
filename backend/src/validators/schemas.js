import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const categorySchema = z.object({
  name: z.string().min(2, 'Category name is required').max(100),
  group: z.enum(['Interior Steel Works', 'Exterior Steel Works', 'Custom Solutions']),
  description: z.string().max(500).optional().default(''),
  order: z.coerce.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
  image: z
    .object({
      url: z.string().optional().default(''),
      publicId: z.string().optional().default(''),
    })
    .optional(),
});

export const enquirySchema = z.object({
  enquiryType: z.enum(['single', 'cart', 'general']).optional().default('single'),
  customer: z.object({
    name: z.string().min(2, 'Customer name is required').max(120),
    phone: z.string().min(7, 'Valid phone number is required').max(25),
    whatsapp: z.string().max(25).optional().default(''),
    email: z.string().email('Invalid email').or(z.literal('')).optional().default(''),
    address: z.string().max(400).optional().default(''),
    installationLocation: z.string().max(200).optional().default(''),
  }),
  items: z
    .array(
      z.object({
        product: z.string().nullable().optional(),
        productSnapshot: z.object({
          name: z.string().min(1),
          slug: z.string().optional().default(''),
          sku: z.string().optional().default(''),
          categoryName: z.string().optional().default(''),
          image: z.string().optional().default(''),
          pricingMethod: z.string().optional().default('sqft'),
          pricePerSqft: z.coerce.number().min(0).optional().default(0),
          startingPrice: z.coerce.number().min(0).optional().default(0),
        }),
        widthFeet: z.coerce.number().min(0).optional().default(0),
        widthInches: z.coerce.number().min(0).max(11.99).optional().default(0),
        heightFeet: z.coerce.number().min(0).optional().default(0),
        heightInches: z.coerce.number().min(0).max(11.99).optional().default(0),
        areaSqft: z.coerce.number().min(0).optional().default(0),
        quantity: z.coerce.number().int().min(1).optional().default(1),
        materialPreference: z.string().optional().default(''),
        finishPreference: z.string().optional().default(''),
        colorPreference: z.string().optional().default(''),
        notes: z.string().optional().default(''),
        estimatedAmount: z.coerce.number().min(0).optional().default(0),
      })
    )
    .min(0)
    .optional()
    .default([]),
  additionalRequirements: z.string().max(2000).optional().default(''),
  referenceImage: z
    .object({
      url: z.string().optional().default(''),
      publicId: z.string().optional().default(''),
    })
    .optional(),
});

export const reviewCreateSchema = z.object({
  customerName: z.string().min(2, 'Name is required').max(100),
  rating: z.coerce.number().int().min(1).max(5),
  reviewText: z.string().min(10, 'Please write at least 10 characters').max(1500),
  projectCategory: z.string().max(100).optional().default('General'),
});
