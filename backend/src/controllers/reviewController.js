import Review from '../models/Review.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { reviewCreateSchema } from '../validators/schemas.js';
import { logActivity } from '../utils/activityLogger.js';

export const getReviews = asyncHandler(async (req, res) => {
  const { all, featured, status } = req.query;
  const filter = {};

  if (all !== 'true') {
    filter.status = 'Approved';
  } else if (status) {
    filter.status = status;
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  const reviews = await Review.find(filter).sort({ isFeatured: -1, reviewDate: -1 });
  res.json({ success: true, data: reviews });
});

export const createPublicReview = asyncHandler(async (req, res) => {
  const parsed = reviewCreateSchema.parse(req.body);
  const review = await Review.create({
    ...parsed,
    status: 'Pending',
    isFeatured: false,
  });

  res.status(201).json({
    success: true,
    data: review,
    message: 'Thank you for your review! It will appear once verified by our team.',
  });
});

export const createAdminReview = asyncHandler(async (req, res) => {
  const review = await Review.create(req.body);

  await logActivity({
    action: 'CREATE',
    entityType: 'Review',
    entityId: review._id,
    description: `Added review by ${review.customerName}`,
    performedBy: req.admin._id,
  });

  res.status(201).json({ success: true, data: review });
});

export const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!review) throw new AppError('Review not found.', 404);

  await logActivity({
    action: 'UPDATE',
    entityType: 'Review',
    entityId: review._id,
    description: `Updated review by ${review.customerName} (Status: ${review.status})`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, data: review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new AppError('Review not found.', 404);

  await logActivity({
    action: 'DELETE',
    entityType: 'Review',
    entityId: review._id,
    description: `Deleted review by ${review.customerName}`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, message: 'Review deleted.' });
});
