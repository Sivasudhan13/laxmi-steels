import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Enquiry from '../models/Enquiry.js';
import Quotation from '../models/Quotation.js';
import Project from '../models/Project.js';
import Customer from '../models/Customer.js';
import Review from '../models/Review.js';
import ActivityLog from '../models/ActivityLog.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getDashboardAnalytics = asyncHandler(async (_req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    totalProducts,
    activeProducts,
    totalCategories,
    totalEnquiries,
    newEnquiries,
    pendingQuotations,
    approvedQuotations,
    completedProjects,
    totalCustomers,
    totalReviews,
    monthlyEnquiriesRaw,
    statusBreakdownRaw,
    recentEnquiries,
    recentActivities,
    mostViewedProducts,
    mostEnquiredProducts,
    latestReviews,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ isPublished: true }),
    Category.countDocuments(),
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: 'New' }),
    Quotation.countDocuments({ status: { $in: ['Draft', 'Sent'] } }),
    Quotation.countDocuments({ status: 'Accepted' }),
    Project.countDocuments({ isPublished: true }),
    Customer.countDocuments(),
    Review.countDocuments(),
    Enquiry.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
          estimatedValue: { $sum: '$totalEstimatedAmount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Enquiry.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Enquiry.find().sort({ createdAt: -1 }).limit(6),
    ActivityLog.find().populate('performedBy', 'name').sort({ createdAt: -1 }).limit(8),
    Product.find().sort({ viewCount: -1 }).limit(5).select('name slug viewCount enquiryCount images'),
    Product.find().sort({ enquiryCount: -1 }).limit(5).select('name slug viewCount enquiryCount images'),
    Review.find().sort({ createdAt: -1 }).limit(5),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyEnquiries = monthlyEnquiriesRaw.map((m) => ({
    month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
    enquiries: m.count,
    estimatedValue: m.estimatedValue,
  }));

  res.json({
    success: true,
    data: {
      counts: {
        totalProducts,
        activeProducts,
        totalCategories,
        totalEnquiries,
        newEnquiries,
        pendingQuotations,
        approvedQuotations,
        completedProjects,
        totalCustomers,
        totalReviews,
      },
      monthlyEnquiries,
      statusBreakdown: statusBreakdownRaw.map((s) => ({ status: s._id, count: s.count })),
      recentEnquiries,
      recentActivities,
      mostViewedProducts,
      mostEnquiredProducts,
      latestReviews,
    },
  });
});
