import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { loginSchema } from '../validators/schemas.js';
import { logActivity } from '../utils/activityLogger.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);

  const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
  if (!admin || !admin.isActive) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await admin.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  admin.lastLogin = new Date();
  await admin.save({ validateBeforeSave: false });

  const token = signToken(admin._id);
  res.cookie('lexmi_admin_token', token, cookieOptions());

  await logActivity({
    action: 'LOGIN',
    entityType: 'Admin',
    entityId: admin._id,
    description: `${admin.name} logged into admin portal`,
    performedBy: admin._id,
  });

  res.json({
    success: true,
    token,
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      lastLogin: admin.lastLogin,
    },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('lexmi_admin_token', {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  res.json({ success: true, message: 'Logged out successfully.' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    admin: req.admin,
  });
});

export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    throw new AppError('Current password and a new password (min 8 chars) are required.', 400);
  }

  const admin = await Admin.findById(req.admin._id).select('+password');
  const isMatch = await admin.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 400);
  }

  admin.password = newPassword;
  await admin.save();

  await logActivity({
    action: 'PASSWORD_CHANGE',
    entityType: 'Admin',
    entityId: admin._id,
    description: 'Admin password updated',
    performedBy: admin._id,
  });

  res.json({ success: true, message: 'Password updated successfully.' });
});
