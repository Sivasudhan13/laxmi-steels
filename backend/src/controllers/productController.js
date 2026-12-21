import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { logActivity } from '../utils/activityLogger.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    category,
    group,
    material,
    search,
    featured,
    newArrival,
    bestSeller,
    minPrice,
    maxPrice,
    sort = 'newest',
    all,
  } = req.query;

  const filter = {};
  if (all !== 'true') {
    filter.isPublished = true;
  }

  if (category) {
    const catDoc = await Category.findOne({
      $or: [
        { slug: category },
        ...(category.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: category }] : []),
      ],
    });
    if (catDoc) {
      filter.category = catDoc._id;
    } else {
      return res.json({
        success: true,
        data: [],
        pagination: { total: 0, page: 1, pages: 0, limit: Number(limit) },
      });
    }
  } else if (group) {
    const cats = await Category.find({ group, isActive: true }).select('_id');
    filter.category = { $in: cats.map((c) => c._id) };
  }

  if (material) {
    filter.materials = { $regex: new RegExp(material, 'i') };
  }

  if (featured === 'true') filter.isFeatured = true;
  if (newArrival === 'true') filter.isNewArrival = true;
  if (bestSeller === 'true') filter.isBestSeller = true;

  if (minPrice || maxPrice) {
    filter['pricingConfig.pricePerSqft'] = {};
    if (minPrice) filter['pricingConfig.pricePerSqft'].$gte = Number(minPrice);
    if (maxPrice) filter['pricingConfig.pricePerSqft'].$lte = Number(maxPrice);
  }

  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { name: regex },
      { shortDescription: regex },
      { description: regex },
      { designType: regex },
      { sku: regex },
      { materials: regex },
    ];
  }

  let sortObj = { createdAt: -1 };
  if (sort === 'price_asc') sortObj = { 'pricingConfig.pricePerSqft': 1 };
  else if (sort === 'price_desc') sortObj = { 'pricingConfig.pricePerSqft': -1 };
  else if (sort === 'popular') sortObj = { enquiryCount: -1, viewCount: -1 };
  else if (sort === 'name_asc') sortObj = { name: 1 };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug group')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate(
    'category',
    'name slug group'
  );
  if (!product) throw new AppError('Product not found.', 404);

  // Increment view count asynchronously
  Product.findByIdAndUpdate(product._id, { $inc: { viewCount: 1 } }).catch(() => {});

  const related = await Product.find({
    category: product.category?._id,
    _id: { $ne: product._id },
    isPublished: true,
  })
    .populate('category', 'name slug group')
    .limit(4);

  res.json({ success: true, data: product, related });
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  const populated = await product.populate('category', 'name slug group');

  await logActivity({
    action: 'CREATE',
    entityType: 'Product',
    entityId: product._id,
    description: `Added product "${product.name}" (${product.sku})`,
    performedBy: req.admin._id,
  });

  res.status(201).json({ success: true, data: populated });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('category', 'name slug group');

  if (!product) throw new AppError('Product not found.', 404);

  await logActivity({
    action: 'UPDATE',
    entityType: 'Product',
    entityId: product._id,
    description: `Updated product "${product.name}"`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, data: product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new AppError('Product not found.', 404);

  await logActivity({
    action: 'DELETE',
    entityType: 'Product',
    entityId: product._id,
    description: `Deleted product "${product.name}"`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, message: 'Product deleted.' });
});
