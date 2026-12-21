import 'dotenv/config';
import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Project from '../models/Project.js';
import CompanySettings from '../models/CompanySettings.js';
import WebsiteContent from '../models/WebsiteContent.js';

const categoriesData = [
  // Interior Steel Works
  { name: 'Stainless Steel Staircase Railings', group: 'Interior Steel Works', order: 1, description: 'Precision-engineered SS 304 & 316 staircase railings for modern interiors.' },
  { name: 'Glass Staircase Railings', group: 'Interior Steel Works', order: 2, description: 'Toughened laminated glass balustrades with brushed steel spigots and handrails.' },
  { name: 'Modern Steel Handrails', group: 'Interior Steel Works', order: 3, description: 'Minimalist wall-mounted and post-mounted architectural handrails.' },
  { name: 'Indoor Balcony Railings', group: 'Interior Steel Works', order: 4, description: 'Refined indoor mezzanine and atrium railings.' },
  { name: 'Steel Room Partitions', group: 'Interior Steel Works', order: 5, description: 'Sleek PVD-coated and matte black steel room dividers.' },
  { name: 'Decorative Metal Partitions', group: 'Interior Steel Works', order: 6, description: 'Laser-cut architectural screens and bespoke interior metal panels.' },
  { name: 'Steel Interior Frames', group: 'Interior Steel Works', order: 7, description: 'Slim-profile steel door and window frames for contemporary spaces.' },
  { name: 'Custom Metal Furniture', group: 'Interior Steel Works', order: 8, description: 'Architectural console tables, shelving frames, and bespoke steel accents.' },
  // Exterior Steel Works
  { name: 'Balcony Railings', group: 'Exterior Steel Works', order: 9, description: 'Weather-resistant exterior balcony railings in SS 316 and powder-coated steel.' },
  { name: 'Exterior Staircase Railings', group: 'Exterior Steel Works', order: 10, description: 'Heavy-duty exterior stair railings engineered for durability.' },
  { name: 'Main Entrance Gates', group: 'Exterior Steel Works', order: 11, description: 'Grand architectural main gates combining laser-cut steel and hardwood accents.' },
  { name: 'Sliding Gates', group: 'Exterior Steel Works', order: 12, description: 'Motorized and manual architectural sliding gates.' },
  { name: 'Steel Compound Gates', group: 'Exterior Steel Works', order: 13, description: 'Perimeter security gates with refined architectural proportions.' },
  { name: 'Window Grills', group: 'Exterior Steel Works', order: 14, description: 'Contemporary geometric window grills for safety and facade harmony.' },
  { name: 'Safety Grills', group: 'Exterior Steel Works', order: 15, description: 'Discreet high-tensile safety grills for high-rise balconies and windows.' },
  { name: 'Terrace Railings', group: 'Exterior Steel Works', order: 16, description: 'Panoramic terrace and rooftop balustrade systems.' },
  { name: 'Pergolas', group: 'Exterior Steel Works', order: 17, description: 'Architectural steel pergolas for courtyards, terraces, and poolside lounges.' },
  { name: 'Steel Canopies', group: 'Exterior Steel Works', order: 18, description: 'Cantilevered steel and glass entrance canopies.' },
  { name: 'Architectural Facade Elements', group: 'Exterior Steel Works', order: 19, description: 'Custom steel louvers, fins, and exterior cladding structures.' },
  // Custom Solutions
  { name: 'Custom Staircase Designs', group: 'Custom Solutions', order: 20, description: 'Bespoke floating, spiral, and cantilevered steel staircase structures.' },
  { name: 'Custom Balcony Designs', group: 'Custom Solutions', order: 21, description: 'Tailored balcony steelwork crafted to architectural drawings.' },
  { name: 'Custom Gates', group: 'Custom Solutions', order: 22, description: 'One-of-a-kind estate and villa gates fabricated to specification.' },
  { name: 'Residential Steel Projects', group: 'Custom Solutions', order: 23, description: 'End-to-end architectural steel packages for luxury residences.' },
  { name: 'Commercial Steel Projects', group: 'Custom Solutions', order: 24, description: 'Turnkey structural and decorative steelwork for commercial buildings.' },
];

import { fileURLToPath } from 'url';
import path from 'path';

export const seedDatabase = async ({ skipConnect = false } = {}) => {
  if (!skipConnect) {
    await connectDB();
  }

  // 1. Seed Initial Admin
  const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@lexmisteels.com';
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'ChangeMeStrong!2026';
  const adminName = process.env.ADMIN_SEED_NAME || 'Lexmi Steels Admin';

  let admin = await Admin.findOne({ email: adminEmail });
  if (!admin) {
    admin = await Admin.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'super_admin',
    });
    console.log(`Seeded Admin: ${adminEmail}`);
  } else {
    console.log(`Admin already exists: ${adminEmail}`);
  }

  // 2. Seed Categories
  const categoryMap = {};
  for (const cat of categoriesData) {
    let doc = await Category.findOne({ name: cat.name });
    if (!doc) {
      doc = await Category.create(cat);
    }
    categoryMap[cat.name] = doc._id;
  }
  console.log(`Seeded ${Object.keys(categoryMap).length} categories.`);

  // 3. Seed Sample Architectural Products (upsert by SKU)
  const sampleProducts = [
      {
        name: 'Aurelia Frameless Glass & SS 316 Staircase Railing',
        sku: 'LS-INT-101',
        category: categoryMap['Glass Staircase Railings'],
        designType: 'Minimalist Architectural',
        shortDescription: '12mm toughened laminated glass paired with satin-brushed SS 316 spigots and champagne PVD top rail.',
        description:
          'Engineered for contemporary residences and double-height foyers, the Aurelia Glass Staircase Railing seamlessly integrates structural 12mm toughened glass with precision-machined SS 316 hardware. Optional PVD Champagne Gold or Matte Black top rails elevate the interior aesthetic.',
        materials: ['SS 316 Marine Grade', '12mm Toughened Glass', 'PVD Coated Steel'],
        finishes: ['Satin Brushed', 'Champagne PVD', 'Mirror Polish', 'Matte Black'],
        colorOptions: ['Champagne Gold', 'Brushed Silver', 'Charcoal Black'],
        specifications: [
          { label: 'Glass Thickness', value: '12mm Toughened / 13.52mm Laminated' },
          { label: 'Steel Grade', value: 'AISI 316 / 304' },
          { label: 'Standard Height', value: '36 inches (3 Feet)' },
          { label: 'Mounting', value: 'Side-mounted / Core-drilled Spigots' },
        ],
        suitableApplications: ['Duplex Staircases', 'Luxury Villas', 'Corporate Atriums'],
        installationInfo: 'On-site laser alignment and chemical anchor fixing included.',
        maintenanceInfo: 'Wipe with microfiber cloth and mild neutral cleaner.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
            alt: 'Aurelia Glass Staircase Railing',
          },
          {
            url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
            alt: 'Modern interior staircase detail',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 1850,
          startingPrice: 25000,
          minimumCharge: 18000,
          additionalMaterialCharge: 0,
          designCharge: 2500,
          installationCharge: 3500,
          showPrice: true,
        },
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: false,
        isPublished: true,
      },
      {
        name: 'Verona PVD Champagne Steel Room Partition',
        sku: 'LS-INT-104',
        category: categoryMap['Steel Room Partitions'],
        designType: 'Linear Fluted Architectural',
        shortDescription: 'Floor-to-ceiling PVD champagne gold stainless steel vertical fins for open-plan living spaces.',
        description:
          'The Verona Steel Room Partition defines living and dining zones without obstructing natural light. Fabricated from seamless SS 304 hollow profiles with vacuum PVD titanium coating for scratch-resistant brilliance.',
        materials: ['SS 304', 'PVD Titanium Coated Steel'],
        finishes: ['Champagne Gold PVD', 'Rose Gold PVD', 'Brushed Bronze'],
        colorOptions: ['Champagne Gold', 'Deep Bronze', 'Matte Black'],
        specifications: [
          { label: 'Profile Section', value: '25mm x 50mm Seamless Tube' },
          { label: 'Coating', value: 'Vacuum PVD' },
          { label: 'Max Height', value: 'Up to 14 Feet' },
        ],
        suitableApplications: ['Living-Dining Dividers', 'Hotel Lobbies', 'Executive Suites'],
        installationInfo: 'Concealed top and bottom channel anchoring.',
        maintenanceInfo: 'Dry microfiber wipe; avoid abrasive pads.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
            alt: 'Verona Steel Room Partition',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 1650,
          startingPrice: 22000,
          minimumCharge: 15000,
          additionalMaterialCharge: 0,
          designCharge: 2000,
          installationCharge: 2500,
          showPrice: true,
        },
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: true,
        isPublished: true,
      },
      {
        name: 'Monolith Architectural Sliding Main Gate',
        sku: 'LS-EXT-201',
        category: categoryMap['Main Entrance Gates'],
        designType: 'Contemporary Louvered',
        shortDescription: 'Heavy-duty galvanized & SS 304 architectural sliding gate with precision laser-cut louvers.',
        description:
          'Designed for commanding street presence and perimeter security, the Monolith Main Entrance Gate features precision-welded structural steel framing, weather-sealed powder coating, and stainless steel architectural accents. Automation-ready.',
        materials: ['SS 304', 'Hot-Dip Galvanized Steel', 'WPC / Teak Accents'],
        finishes: ['Textured Charcoal Powder Coat', 'Bronze Metallic', 'Brushed SS'],
        colorOptions: ['Charcoal Matte', 'Deep Bronze', 'Graphite Grey'],
        specifications: [
          { label: 'Frame Thickness', value: '3mm Structural Steel' },
          { label: 'Track System', value: 'Heavy-Duty V-Groove / Cantilever' },
          { label: 'Automation', value: 'Compatible with 800kg–1500kg Motors' },
        ],
        suitableApplications: ['Villa Entrances', 'Bungalow Compounds', 'Gated Estates'],
        installationInfo: 'Includes civil track alignment and gate commissioning.',
        maintenanceInfo: 'Annual track lubrication and mild wash.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
            alt: 'Monolith Architectural Main Gate',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 1450,
          startingPrice: 45000,
          minimumCharge: 35000,
          additionalMaterialCharge: 0,
          designCharge: 3000,
          installationCharge: 5000,
          showPrice: true,
        },
        isFeatured: true,
        isBestSeller: false,
        isNewArrival: true,
        isPublished: true,
      },
      {
        name: 'Horizon Marine-Grade Balcony Railing',
        sku: 'LS-EXT-205',
        category: categoryMap['Balcony Railings'],
        designType: 'Linear Horizontal Rail',
        shortDescription: 'Corrosion-proof SS 316 exterior balcony railing with sleek horizontal balusters.',
        description:
          'Engineered for coastal and urban high-rise environments, the Horizon Balcony Railing utilizes marine-grade SS 316 with argon-purged TIG welds and satin-brushed finishing for decades of rust-free performance.',
        materials: ['SS 316 Marine Grade', 'SS 304'],
        finishes: ['Satin Brushed', 'Mirror Polish'],
        colorOptions: ['Natural Stainless', 'Matte Black'],
        specifications: [
          { label: 'Top Rail', value: '50mm x 25mm Rectangular / 50mm Round' },
          { label: 'Vertical Posts', value: '40mm x 40mm Solid Base Plate' },
          { label: 'Standard Height', value: '3.5 Feet (42 inches)' },
        ],
        suitableApplications: ['Exterior Balconies', 'Terraces', 'Penthouse Decks'],
        installationInfo: 'Heavy-duty SS anchor fasteners with waterproof sealant.',
        maintenanceInfo: 'Periodic clean water rinse in coastal zones.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
            alt: 'Horizon Balcony Railing',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 1250,
          startingPrice: 18000,
          minimumCharge: 12000,
          additionalMaterialCharge: 0,
          designCharge: 0,
          installationCharge: 2000,
          showPrice: true,
        },
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: false,
        isPublished: true,
      },
      {
        name: 'Solstice Architectural Steel Pergola',
        sku: 'LS-EXT-212',
        category: categoryMap['Pergolas'],
        designType: 'Cantilevered Louvered Canopy',
        shortDescription: 'Custom-engineered outdoor steel pergola with polycarbonate or laminated glass roof option.',
        description:
          'Transform terraces and garden lounges into all-weather architectural retreats. The Solstice Steel Pergola combines heavy-gauge structural steel beams with clean concealed drainage and optional integrated LED channels.',
        materials: ['Structural MS Steel', 'SS 304 Cladding', 'Toughened Glass'],
        finishes: ['PU Architectural Coat', 'Matte Charcoal', 'Deep Bronze'],
        colorOptions: ['Charcoal Black', 'Bronze', 'Warm Ivory'],
        specifications: [
          { label: 'Main Beams', value: '150mm x 75mm Structural RHS' },
          { label: 'Roofing', value: 'Optional 10mm Toughened Glass / Louvers' },
          { label: 'Span', value: 'Custom up to 24 Feet' },
        ],
        suitableApplications: ['Rooftop Terraces', 'Garden Patios', 'Courtyards'],
        installationInfo: 'Turnkey structural erection and waterproofing.',
        maintenanceInfo: 'Minimal; inspect gutter channels seasonally.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
            alt: 'Solstice Architectural Steel Pergola',
          },
        ],
        pricingConfig: {
          method: 'custom',
          pricePerSqft: 0,
          startingPrice: 85000,
          minimumCharge: 65000,
          additionalMaterialCharge: 0,
          designCharge: 5000,
          installationCharge: 10000,
          showPrice: false,
        },
        isFeatured: false,
        isBestSeller: false,
        isNewArrival: true,
        isPublished: true,
      },
      {
        name: 'Linear SS 304 Vertical Baluster Staircase Railing',
        sku: 'LS-INT-108',
        category: categoryMap['Stainless Steel Staircase Railings'],
        designType: 'Contemporary Linear',
        shortDescription: 'Sleek vertical SS 304 rod balusters with solid brushed stainless steel top handrail.',
        description:
          'A timeless architectural staircase railing featuring 16mm solid SS 304 vertical rods spaced for child safety and clean sightlines, topped with a chamfered satin-brushed handrail.',
        materials: ['SS 304', 'Brushed Stainless Steel'],
        finishes: ['Satin Brushed', 'Mirror Polish', 'Matte Black PVD'],
        colorOptions: ['Brushed Silver', 'Charcoal Black'],
        specifications: [
          { label: 'Steel Grade', value: 'AISI 304' },
          { label: 'Baluster Dia', value: '16mm Solid Bar' },
          { label: 'Top Rail', value: '50mm x 25mm Rectangular' },
        ],
        suitableApplications: ['Duplex Homes', 'Showrooms', 'Office Stairwells'],
        installationInfo: 'Base-plate or core-drilled marble mounting.',
        maintenanceInfo: 'Wipe with dry microfiber cloth.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1200&q=80',
            alt: 'Linear SS 304 Staircase Railing',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 1350,
          startingPrice: 20000,
          minimumCharge: 14000,
          additionalMaterialCharge: 0,
          designCharge: 1500,
          installationCharge: 2500,
          showPrice: true,
        },
        isFeatured: false,
        isBestSeller: true,
        isNewArrival: false,
        isPublished: true,
      },
      {
        name: 'Atelier Laser-Cut Decorative Metal Screen',
        sku: 'LS-INT-112',
        category: categoryMap['Decorative Metal Partitions'],
        designType: 'Geometric CNC Laser-Cut',
        shortDescription: 'Bespoke CNC laser-cut stainless steel privacy screen in champagne gold PVD finish.',
        description:
          'Architectural partition screen precision-cut from 3mm SS 304 plate with custom geometric motifs, framed in slim-profile channel and finished in vacuum PVD champagne gold.',
        materials: ['SS 304 Plate', 'PVD Titanium Coated Steel'],
        finishes: ['Champagne Gold PVD', 'Antique Bronze', 'Matte Black'],
        colorOptions: ['Champagne Gold', 'Deep Bronze', 'Matte Black'],
        specifications: [
          { label: 'Sheet Thickness', value: '3mm CNC Laser-Cut' },
          { label: 'Frame', value: '38mm x 19mm Seamless Box' },
        ],
        suitableApplications: ['Foyer Screens', 'Pooja Room Partitions', 'Boutique Hotels'],
        installationInfo: 'Concealed floor-to-ceiling pivot or fixed brackets.',
        maintenanceInfo: 'Soft microfiber dusting only.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=1200&q=80',
            alt: 'Atelier Laser-Cut Metal Screen',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 1950,
          startingPrice: 28000,
          minimumCharge: 20000,
          additionalMaterialCharge: 0,
          designCharge: 3000,
          installationCharge: 2500,
          showPrice: true,
        },
        isFeatured: true,
        isBestSeller: false,
        isNewArrival: true,
        isPublished: true,
      },
      {
        name: 'Minimalist Wall-Mounted Architectural Handrail',
        sku: 'LS-INT-115',
        category: categoryMap['Modern Steel Handrails'],
        designType: 'Floating Wall-Mount',
        shortDescription: 'Concealed-bracket SS 304 wall-mounted handrail with warm satin finish.',
        description:
          'Ergonomic rectangular or round stainless steel handrail engineered with concealed wall standoff brackets for clean corridor and staircase support.',
        materials: ['SS 304', 'SS 316'],
        finishes: ['Satin Brushed', 'Matte Black', 'Champagne PVD'],
        colorOptions: ['Brushed Silver', 'Champagne Gold', 'Matte Black'],
        specifications: [
          { label: 'Profile', value: '40mm x 20mm / 42mm Round' },
          { label: 'Bracket Type', value: 'Concealed Wall Standoff' },
        ],
        suitableApplications: ['Interior Staircases', 'Senior-Friendly Corridors', 'Clinics'],
        installationInfo: 'Heavy-duty wall anchor installation.',
        maintenanceInfo: 'Wipe with damp cloth.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
            alt: 'Wall-Mounted Steel Handrail',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 950,
          startingPrice: 9500,
          minimumCharge: 7500,
          additionalMaterialCharge: 0,
          designCharge: 0,
          installationCharge: 1500,
          showPrice: true,
        },
        isFeatured: false,
        isBestSeller: false,
        isNewArrival: true,
        isPublished: true,
      },
      {
        name: 'Sentinel Automated Cantilever Sliding Gate',
        sku: 'LS-EXT-208',
        category: categoryMap['Sliding Gates'],
        designType: 'Trackless Cantilever',
        shortDescription: 'Heavy-duty trackless cantilever sliding gate with galvanized steel core and brushed SS inlays.',
        description:
          'Engineered for uneven driveways without ground tracks, the Sentinel Cantilever Sliding Gate glides smoothly on sealed bearing carriages and supports remote motorized automation.',
        materials: ['Galvanized Structural Steel', 'SS 304 Inlays'],
        finishes: ['Anthracite PU Coat', 'Textured Bronze'],
        colorOptions: ['Anthracite Grey', 'Charcoal Black', 'Bronze'],
        specifications: [
          { label: 'Span', value: '12 ft to 28 ft Clear Opening' },
          { label: 'Automation', value: 'Motorized Rack & Pinion Ready' },
        ],
        suitableApplications: ['Luxury Villas', 'Commercial Campuses', 'Apartment Entrances'],
        installationInfo: 'Includes concrete counterweight footing and carriage alignment.',
        maintenanceInfo: 'Annual roller inspection.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?auto=format&fit=crop&w=1200&q=80',
            alt: 'Sentinel Cantilever Sliding Gate',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 1600,
          startingPrice: 55000,
          minimumCharge: 45000,
          additionalMaterialCharge: 0,
          designCharge: 3500,
          installationCharge: 6000,
          showPrice: true,
        },
        isFeatured: false,
        isBestSeller: true,
        isNewArrival: false,
        isPublished: true,
      },
      {
        name: 'Vanguard Geometric SS Window Safety Grill',
        sku: 'LS-EXT-215',
        category: categoryMap['Window Grills'],
        designType: 'Modern Architectural Grid',
        shortDescription: 'High-tensile SS 304 geometric window grill combining unobtrusive views with perimeter security.',
        description:
          'Replaces bulky traditional bars with clean 12mm solid stainless steel geometric profiles, powder-coated or satin-finished to harmonize with modern facade fenestration.',
        materials: ['SS 304 Solid Bar', 'Powder-Coated Steel'],
        finishes: ['Matte Charcoal', 'Satin Brushed', 'Bronze'],
        colorOptions: ['Charcoal Black', 'Natural SS', 'Deep Bronze'],
        specifications: [
          { label: 'Bar Section', value: '12mm Solid Square / Round' },
          { label: 'Spacing', value: '100mm–120mm Clear Gap' },
        ],
        suitableApplications: ['Residential Windows', 'High-Rise Apartments', 'Ground Floor Villas'],
        installationInfo: 'Tamper-proof concealed fastener fixing.',
        maintenanceInfo: 'Zero rust; occasional water rinse.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1200&q=80',
            alt: 'Vanguard Geometric Window Grill',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 780,
          startingPrice: 8500,
          minimumCharge: 6500,
          additionalMaterialCharge: 0,
          designCharge: 0,
          installationCharge: 1500,
          showPrice: true,
        },
        isFeatured: false,
        isBestSeller: true,
        isNewArrival: false,
        isPublished: true,
      },
      {
        name: 'Skyline Toughened Glass Terrace Balustrade',
        sku: 'LS-EXT-219',
        category: categoryMap['Terrace Railings'],
        designType: 'Panoramic Glass Rail',
        shortDescription: 'Weatherproof SS 316 shoe-mounted laminated glass terrace railing for uninterrupted skyline views.',
        description:
          'Designed for rooftop lounges and penthouse terraces, utilizing extruded aluminum/SS 316 base channels and 13.52mm SentryGlas laminated panels for wind-load resilience.',
        materials: ['SS 316 Marine Grade', '13.52mm Laminated Glass'],
        finishes: ['Satin Brushed', 'Anodized Charcoal'],
        colorOptions: ['Clear Glass / Brushed SS', 'Tinted Grey / Charcoal'],
        specifications: [
          { label: 'Glass Spec', value: '13.52mm Toughened Laminated' },
          { label: 'Height', value: '3.5 Feet to 4 Feet' },
        ],
        suitableApplications: ['Rooftop Terraces', 'Penthouse Decks', 'Poolside Lounges'],
        installationInfo: 'Structural chemical anchoring and drainage weeping channel.',
        maintenanceInfo: 'Standard glass cleaner.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80',
            alt: 'Skyline Glass Terrace Balustrade',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 2100,
          startingPrice: 35000,
          minimumCharge: 25000,
          additionalMaterialCharge: 0,
          designCharge: 2500,
          installationCharge: 4000,
          showPrice: true,
        },
        isFeatured: true,
        isBestSeller: false,
        isNewArrival: true,
        isPublished: true,
      },
      {
        name: 'Cantilevered Floating Steel Spine Staircase',
        sku: 'LS-CUS-301',
        category: categoryMap['Custom Staircase Designs'],
        designType: 'Bespoke Structural Spine',
        shortDescription: 'Custom-engineered central mono-stringer steel staircase with solid hardwood or stone treads.',
        description:
          'A sculptural architectural centerpiece fabricated from heavy-gauge laser-cut mild steel box stringers, engineered to site-specific floor-to-floor heights and paired with glass or steel balustrades.',
        materials: ['Structural MS Plate', 'SS 316 Hardware', 'Hardwood / Stone Treads'],
        finishes: ['PU Matte Black', 'Champagne Metallic', 'Satin Bronze'],
        colorOptions: ['Charcoal Black', 'Bronze', 'Custom RAL'],
        specifications: [
          { label: 'Stringer', value: '10mm–12mm Structural Box Spine' },
          { label: 'Load Rating', value: 'Engineered to IS/BS Residential & Commercial Codes' },
        ],
        suitableApplications: ['Double-Height Foyers', 'Luxury Penthouses', 'Flagship Studios'],
        installationInfo: 'Full structural survey, CAD shop drawings, and turnkey erection.',
        maintenanceInfo: 'Annual structural bolt inspection.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600585154084-4e5fe7c39198?auto=format&fit=crop&w=1200&q=80',
            alt: 'Cantilevered Floating Steel Staircase',
          },
        ],
        pricingConfig: {
          method: 'custom',
          pricePerSqft: 0,
          startingPrice: 185000,
          minimumCharge: 150000,
          additionalMaterialCharge: 0,
          designCharge: 10000,
          installationCharge: 20000,
          showPrice: false,
        },
        isFeatured: false,
        isBestSeller: false,
        isNewArrival: true,
        isPublished: true,
      },
      {
        name: 'Mezzanine Brushed Brass & SS Indoor Balcony Rail',
        sku: 'LS-INT-119',
        category: categoryMap['Indoor Balcony Railings'],
        designType: 'Double-Height Atrium',
        shortDescription: 'Slim-profile SS 304 indoor mezzanine railing with champagne PVD vertical pickets.',
        description:
          'Crafted for double-height living rooms and indoor galleries, featuring precision-spaced 12mm square pickets and a warm brushed champagne PVD top rail.',
        materials: ['SS 304', 'PVD Champagne Steel'],
        finishes: ['Champagne PVD', 'Satin Brushed', 'Matte Black'],
        colorOptions: ['Champagne Gold', 'Charcoal Black', 'Brushed Silver'],
        specifications: [
          { label: 'Height', value: '3.5 Feet (42 inches)' },
          { label: 'Picket Section', value: '12mm x 12mm Solid Square' },
        ],
        suitableApplications: ['Indoor Mezzanines', 'Duplex Galleries', 'Loft Apartments'],
        installationInfo: 'Side-fascia or top-slab concealed mounting.',
        maintenanceInfo: 'Wipe with dry soft cloth.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
            alt: 'Indoor Mezzanine Balcony Railing',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 1480,
          startingPrice: 24000,
          minimumCharge: 16000,
          additionalMaterialCharge: 0,
          designCharge: 2000,
          installationCharge: 2500,
          showPrice: true,
        },
        isFeatured: false,
        isBestSeller: true,
        isNewArrival: false,
        isPublished: true,
      },
      {
        name: 'Crittall-Style Slim Steel Interior Glass Frame',
        sku: 'LS-INT-122',
        category: categoryMap['Steel Interior Frames'],
        designType: 'Industrial Minimalist Grid',
        shortDescription: 'Ultra-slim matte black steel partition door & window frame with fluted or clear glass.',
        description:
          'Architectural steel-framed glass doors and fixed partitions fabricated from precision laser-welded 20mm x 40mm profiles, finished in fine-textured matte charcoal.',
        materials: ['Mild Steel / SS 304', '8mm Fluted / Clear Toughened Glass'],
        finishes: ['Fine-Textured Matte Black', 'Deep Bronze', 'Champagne PVD'],
        colorOptions: ['Charcoal Black', 'Deep Bronze'],
        specifications: [
          { label: 'Sightline Width', value: '20mm Ultra-Slim Profile' },
          { label: 'Glass Option', value: '8mm Clear / Fluted / Tinted' },
        ],
        suitableApplications: ['Home Offices', 'Dining Enclosures', 'Studio Partitions'],
        installationInfo: 'Includes acoustic perimeter gasket and soft-close pivot hardware.',
        maintenanceInfo: 'Standard glass & damp cloth cleaning.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
            alt: 'Slim Steel Interior Glass Frame',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 1750,
          startingPrice: 32000,
          minimumCharge: 22000,
          additionalMaterialCharge: 0,
          designCharge: 2500,
          installationCharge: 3500,
          showPrice: true,
        },
        isFeatured: true,
        isBestSeller: false,
        isNewArrival: true,
        isPublished: true,
      },
      {
        name: 'Bespoke PVD Steel & Marble Console Table Frame',
        sku: 'LS-INT-126',
        category: categoryMap['Custom Metal Furniture'],
        designType: 'Sculptural Foyer Console',
        shortDescription: 'Hand-finished SS 304 geometric console base in brushed gold PVD for marble or stone tops.',
        description:
          'Custom-proportioned foyer console and display shelving frame fabricated from seamless mitered stainless steel tubes with invisible weld joints.',
        materials: ['SS 304 Seamless Tube', 'PVD Titanium Coating'],
        finishes: ['Brushed Champagne Gold', 'Rose Gold', 'Matte Black'],
        colorOptions: ['Champagne Gold', 'Matte Black', 'Bronze'],
        specifications: [
          { label: 'Tube Section', value: '25mm x 25mm Seamless SS 304' },
          { label: 'Load Capacity', value: 'Supports 150kg Natural Stone Top' },
        ],
        suitableApplications: ['Entrance Foyers', 'Living Rooms', 'Hotel Suites'],
        installationInfo: 'Delivered fully assembled with leveling glides.',
        maintenanceInfo: 'Dry microfiber wipe.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
            alt: 'Bespoke PVD Steel Console Frame',
          },
        ],
        pricingConfig: {
          method: 'quantity',
          pricePerSqft: 0,
          startingPrice: 28500,
          minimumCharge: 25000,
          additionalMaterialCharge: 0,
          designCharge: 1500,
          installationCharge: 1000,
          showPrice: true,
        },
        isFeatured: false,
        isBestSeller: false,
        isNewArrival: true,
        isPublished: true,
      },
      {
        name: 'Sovereign Laser-Cut Steel Compound Gate',
        sku: 'LS-EXT-224',
        category: categoryMap['Steel Compound Gates'],
        designType: 'Perforated Architectural Panel',
        shortDescription: 'Double-leaf compound entrance gate with CNC laser-cut privacy panels and SS trims.',
        description:
          'Built for modern residences requiring privacy without sacrificing airflow, featuring 4mm CNC-perforated galvanized steel sheets framed in heavy-duty box sections.',
        materials: ['Galvanized Steel', 'SS 304 Trim'],
        finishes: ['Architectural Charcoal PU', 'Bronze Metallic'],
        colorOptions: ['Charcoal Grey', 'Deep Bronze', 'Matte Black'],
        specifications: [
          { label: 'Leaf Thickness', value: '50mm Structural Frame' },
          { label: 'Hinges', value: 'Heavy-Duty Ball Bearing Pivot' },
        ],
        suitableApplications: ['Independent Houses', 'Bungalows', 'Corner Plots'],
        installationInfo: 'Includes pillar anchor plates and heavy-duty drop bolts.',
        maintenanceInfo: 'Annual hinge lubrication.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
            alt: 'Sovereign Steel Compound Gate',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 1380,
          startingPrice: 38000,
          minimumCharge: 30000,
          additionalMaterialCharge: 0,
          designCharge: 2500,
          installationCharge: 4500,
          showPrice: true,
        },
        isFeatured: false,
        isBestSeller: true,
        isNewArrival: false,
        isPublished: true,
      },
      {
        name: 'Cantilevered Glass & Structural Steel Entrance Canopy',
        sku: 'LS-EXT-229',
        category: categoryMap['Steel Canopies'],
        designType: 'Tension-Rod Glass Canopy',
        shortDescription: 'Architectural entrance canopy with SS 316 tension rods and 13.52mm laminated safety glass.',
        description:
          'Protects main entryways with an airy, sculptural silhouette. Engineered with marine-grade SS 316 spider fittings, tension tie-rods, and laminated toughened glass.',
        materials: ['SS 316 Spider Fittings', '13.52mm Laminated Glass', 'Structural Steel'],
        finishes: ['Satin Brushed SS', 'Charcoal PU Coat'],
        colorOptions: ['Brushed Silver', 'Charcoal Black'],
        specifications: [
          { label: 'Projection', value: '4 Feet to 7 Feet' },
          { label: 'Glass', value: '13.52mm Clear / Frosted Laminated' },
        ],
        suitableApplications: ['Villa Entrances', 'Office Lobbies', 'Showroom Fronts'],
        installationInfo: 'Structural wall-plate chemical anchoring and silicone sealing.',
        maintenanceInfo: 'Periodic glass & rod wipe.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
            alt: 'Architectural Steel & Glass Canopy',
          },
        ],
        pricingConfig: {
          method: 'sqft',
          pricePerSqft: 2250,
          startingPrice: 42000,
          minimumCharge: 32000,
          additionalMaterialCharge: 0,
          designCharge: 3500,
          installationCharge: 5500,
          showPrice: true,
        },
        isFeatured: false,
        isBestSeller: false,
        isNewArrival: true,
        isPublished: true,
      },
      {
        name: 'Aero Architectural Facade Louver & Fin System',
        sku: 'LS-EXT-234',
        category: categoryMap['Architectural Facade Elements'],
        designType: 'Vertical Sun-Breaker Fins',
        shortDescription: 'Custom-extruded steel facade louvers for solar shading and contemporary building elevations.',
        description:
          'Designed for commercial facades and modern residential elevations, providing passive solar heat reduction with crisp vertical architectural rhythm.',
        materials: ['Galvanized Steel', 'SS 304 Brackets'],
        finishes: ['Weatherproof PVDF Coat', 'Wood-Grain Sublimation', 'Charcoal Matte'],
        colorOptions: ['Charcoal', 'Teak Wood Finish', 'Bronze'],
        specifications: [
          { label: 'Fin Profile', value: '100mm x 25mm / 150mm x 30mm' },
          { label: 'Wind Load', value: 'Engineered for High-Rise Elevations' },
        ],
        suitableApplications: ['Commercial Buildings', 'Villa Elevations', 'Staircase Shafts'],
        installationInfo: 'Laser-aligned sub-frame bracketry and structural fixing.',
        maintenanceInfo: 'Rain-washable low-dust PVDF finish.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
            alt: 'Aero Architectural Facade Louvers',
          },
        ],
        pricingConfig: {
          method: 'custom',
          pricePerSqft: 0,
          startingPrice: 75000,
          minimumCharge: 55000,
          additionalMaterialCharge: 0,
          designCharge: 5000,
          installationCharge: 10000,
          showPrice: false,
        },
        isFeatured: false,
        isBestSeller: false,
        isNewArrival: true,
        isPublished: true,
      },
    ];

  await Product.deleteMany({ slug: null });
  for (const prod of sampleProducts) {
    const existing = await Product.findOne({ sku: prod.sku });
    if (!existing) {
      await Product.create(prod);
    }
  }
  console.log(`Ensured ${sampleProducts.length} sample products are seeded.`);

  // 4. Seed Sample Projects (only if empty)
  const existingProjects = await Project.countDocuments();
  if (existingProjects === 0) {
    await Project.insertMany([
      {
        title: 'Double-Height Villa Glass & PVD Staircase',
        category: 'Staircase Projects',
        description:
          'Custom cantilevered staircase balustrade featuring 13.52mm laminated glass and champagne PVD SS 316 handrails.',
        afterImage: {
          url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
        },
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
            alt: 'Completed staircase project',
          },
        ],
        location: 'Residential Villa',
        materialsUsed: ['SS 316', '13.52mm Laminated Glass', 'Champagne PVD'],
        isFeatured: true,
        isPublished: true,
      },
      {
        title: 'Contemporary Courtyard Pergola & Facade Louvers',
        category: 'Residential Exteriors',
        description:
          'Architectural steel pergola and vertical facade sun-breaker fins finished in matte charcoal polyurethane coat.',
        afterImage: {
          url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        },
        images: [
          {
            url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
            alt: 'Exterior pergola and facade',
          },
        ],
        location: 'Private Residence',
        materialsUsed: ['Structural Steel', 'PU Architectural Coating'],
        isFeatured: true,
        isPublished: true,
      },
    ]);
    console.log('Seeded sample architectural projects.');
  }

  // 5. Seed Company Settings & Website Content
  const existingCompany = await CompanySettings.findOne();
  if (!existingCompany) {
    await CompanySettings.create({
      companyName: 'LEXMI STEELS',
      tagline: 'Interior & Exterior Architectural Steel Solutions',
      description:
        'LEXMI STEELS specializes in bespoke architectural steel fabrication, luxury railings, custom gates, and modern interior & exterior metal structures.',
      aboutUs: {
        intro:
          'LEXMI STEELS is an architectural steel design and custom fabrication studio dedicated to precision craftsmanship for residential and commercial spaces.',
        story:
          'Built on a foundation of structural integrity and refined aesthetics, we collaborate with homeowners, architects, and interior designers to deliver steelwork that elevates every space.',
        mission:
          'To engineer and fabricate architectural steel solutions that unite enduring strength, clean geometry, and timeless luxury.',
        vision:
          'To be the trusted benchmark for bespoke interior and exterior steel craftsmanship.',
        expertise:
          'SS 304 & SS 316 railings, frameless glass balustrades, PVD-coated interior partitions, motorized architectural gates, pergolas, and custom facade elements.',
        qualityStandards:
          'Certified stainless steel grades, argon-purged TIG welding, multi-stage surface finishing, and precision laser site measurement.',
        materialsAndTech:
          'AISI 304 & 316 Stainless Steel, Vacuum PVD Titanium Coating, Toughened Laminated Glass, and CNC Laser Cutting.',
        whyChooseUs:
          'Tailored site measurement, transparent square-feet estimation, dedicated project execution, and uncompromising finish quality.',
        companyImage:
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      },
    });
    console.log('Seeded CompanySettings.');
  }

  const existingContent = await WebsiteContent.findOne();
  if (!existingContent) {
    await WebsiteContent.create({
      hero: {
        heading: 'Architectural Steel Craftsmanship for Modern Living',
        subheading: 'LEXMI STEELS • INTERIOR & EXTERIOR DESIGN',
        description:
          'Bespoke stainless steel railings, glass balustrades, designer gates, and custom architectural fabrication tailored to your space.',
        primaryCtaText: 'Explore Catalogue',
        secondaryCtaText: 'Request Quotation',
        heroImages: [
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80',
        ],
      },
      whyChooseUs: [
        {
          title: 'Architectural Precision',
          description: 'Laser-measured site dimensions and CAD-verified fabrication tolerances.',
          icon: 'Ruler',
        },
        {
          title: 'Certified Steel Grades',
          description: 'Authentic AISI 304, marine-grade SS 316, and toughened architectural glass.',
          icon: 'ShieldCheck',
        },
        {
          title: 'Bespoke Finishes',
          description: 'Satin brushed, mirror polish, PVD champagne gold, bronze, and matte black.',
          icon: 'Sparkles',
        },
        {
          title: 'End-to-End Execution',
          description: 'From design consultation and sq.ft. quotation to clean on-site installation.',
          icon: 'Wrench',
        },
      ],
      statistics: {
        yearsExperience: 0,
        completedProjects: 0,
        happyCustomers: 0,
        designVarieties: 0,
        customerReviews: 0,
        residentialProjects: 0,
        commercialProjects: 0,
        showStatistics: false,
      },
    });
    console.log('Seeded WebsiteContent.');
  }

  console.log('Database seed complete.');
};

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
