import Project from '../models/Project.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { logActivity } from '../utils/activityLogger.js';

export const getProjects = asyncHandler(async (req, res) => {
  const { category, featured, all } = req.query;
  const filter = {};
  if (all !== 'true') filter.isPublished = true;
  if (category && category !== 'All') filter.category = category;
  if (featured === 'true') filter.isFeatured = true;

  const projects = await Project.find(filter).sort({ isFeatured: -1, completionDate: -1, createdAt: -1 });
  res.json({ success: true, data: projects });
});

export const getProjectBySlug = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ slug: req.params.slug });
  if (!project) throw new AppError('Project not found.', 404);
  res.json({ success: true, data: project });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create(req.body);

  await logActivity({
    action: 'CREATE',
    entityType: 'Project',
    entityId: project._id,
    description: `Added project "${project.title}"`,
    performedBy: req.admin._id,
  });

  res.status(201).json({ success: true, data: project });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!project) throw new AppError('Project not found.', 404);

  await logActivity({
    action: 'UPDATE',
    entityType: 'Project',
    entityId: project._id,
    description: `Updated project "${project.title}"`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, data: project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) throw new AppError('Project not found.', 404);

  await logActivity({
    action: 'DELETE',
    entityType: 'Project',
    entityId: project._id,
    description: `Deleted project "${project.title}"`,
    performedBy: req.admin._id,
  });

  res.json({ success: true, message: 'Project deleted.' });
});
