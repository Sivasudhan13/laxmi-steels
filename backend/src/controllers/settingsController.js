import CompanySettings from '../models/CompanySettings.js';
import WebsiteContent from '../models/WebsiteContent.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { logActivity } from '../utils/activityLogger.js';

const getOrCreateCompany = async () => {
  let doc = await CompanySettings.findOne();
  if (!doc) doc = await CompanySettings.create({});
  return doc;
};

const getOrCreateContent = async () => {
  let doc = await WebsiteContent.findOne();
  if (!doc) doc = await WebsiteContent.create({});
  return doc;
};

export const getCompanySettings = asyncHandler(async (_req, res) => {
  const company = await getOrCreateCompany();
  res.json({ success: true, data: company });
});

export const updateCompanySettings = asyncHandler(async (req, res) => {
  const company = await getOrCreateCompany();
  Object.assign(company, req.body);
  await company.save();

  await logActivity({
    action: 'UPDATE',
    entityType: 'CompanySettings',
    entityId: company._id,
    description: 'Updated company information & settings',
    performedBy: req.admin._id,
  });

  res.json({ success: true, data: company });
});

export const getWebsiteContent = asyncHandler(async (_req, res) => {
  const content = await getOrCreateContent();
  res.json({ success: true, data: content });
});

export const updateWebsiteContent = asyncHandler(async (req, res) => {
  const content = await getOrCreateContent();
  Object.assign(content, req.body);
  await content.save();

  await logActivity({
    action: 'UPDATE',
    entityType: 'WebsiteContent',
    entityId: content._id,
    description: 'Updated website content & SEO settings',
    performedBy: req.admin._id,
  });

  res.json({ success: true, data: content });
});

export const getStatistics = asyncHandler(async (_req, res) => {
  const content = await getOrCreateContent();
  res.json({ success: true, data: content.statistics });
});

export const updateStatistics = asyncHandler(async (req, res) => {
  const content = await getOrCreateContent();
  content.statistics = { ...content.statistics.toObject(), ...req.body };
  await content.save();

  await logActivity({
    action: 'UPDATE',
    entityType: 'Statistics',
    entityId: content._id,
    description: 'Updated company statistics',
    performedBy: req.admin._id,
  });

  res.json({ success: true, data: content.statistics });
});
