import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async ({
  action,
  entityType,
  entityId = '',
  description,
  performedBy = null,
  metadata = {},
}) => {
  try {
    await ActivityLog.create({
      action,
      entityType,
      entityId: String(entityId),
      description,
      performedBy,
      metadata,
    });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};
