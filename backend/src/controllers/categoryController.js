import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { categorySchema } from '../validators/schemas.js';
import { logActivity } from '../utils/activityLogger.js';

export const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.all === 'true';
  const filter = includeInactive ? {} : { isActive: true };
  if (req.query.group) {
    filter.group = req.query.group;
  }

  const categories = await Category.find(filter).sort({ order: 1, name: 1 });
  res.json({ success: true, data: categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const payload = categorySchema.parse(req.body);
  const category = await Category.create(payload);

  await logActivity({
    action: 'CREATE',
    entityType: 'Category',
    entityId: category._id,
    description: `Created category "${category.name}"`,
    performedBy: req.admin._id,
  });

  res.status(201).json({ success: true, data: category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new AppError('Category not found.', 404);

  await logActivity({
    action: 'UPDATE',
    entityType: 'Category',
    entityId: category._id,
    description: `Updated category "${category.name}"`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, data: category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const productCount = await Product.countDocuments({ category: req.params.id });
  if (productCount > 0) {
    throw new AppError(
      `Cannot delete category with ${productCount} linked product(s). Reassign or remove products first.`,
      400
    );
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError('Category not found.', 404);

  await logActivity({
    action: 'DELETE',
    entityType: 'Category',
    entityId: category._id,
    description: `Deleted category "${category.name}"`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, message: 'Category deleted.' });
});

export const reorderCategories = asyncHandler(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) {
    throw new AppError('Items array is required.', 400);
  }

  const ops = items.map((item) => ({
    updateOne: {
      filter: { _id: item.id },
      update: { $set: { order: Number(item.order) || 0 } },
    },
  }));

  await Category.bulkWrite(ops);
  res.json({ success: true, message: 'Category order updated.' });
});
