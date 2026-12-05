import crypto from 'crypto';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken, required, isEmail, assertPassword, pick } from '../utils/helpers.js';

const sendAuth = (res, user, status = 200) =>
  res.status(status).json({ success: true, token: signToken(user._id), user });

export const register = asyncHandler(async (req, res) => {
  required(req.body, ['name', 'email', 'password']);
  if (!isEmail(req.body.email)) throw new AppError('Enter a valid email address', 400);
  assertPassword(req.body.password);
  if (await User.findOne({ email: req.body.email.toLowerCase() })) {
    throw new AppError('An account with this email already exists', 409);
  }
  // Role is never taken from the request body: public sign-ups are always customers.
  const user = await User.create({ name: req.body.name, email: req.body.email, password: req.body.password });
  sendAuth(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  required(req.body, ['email', 'password']);
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(req.body.password))) {
    throw new AppError('Invalid email or password', 401);
  }
  if (!user.isActive) throw new AppError('This account has been deactivated', 403);
  sendAuth(res, user);
});

// JWTs are stateless; the client discards the token. Endpoint exists for a clean API contract.
export const logout = (req, res) => res.json({ success: true, message: 'Logged out' });

export const getMe = (req, res) => res.json({ success: true, user: req.user });

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = pick(req.body, ['name', 'phone']);
  if (updates.name !== undefined && String(updates.name).trim().length < 2) throw new AppError('Name is too short', 400);
  if (updates.phone && !/^[0-9+\-\s]{10,15}$/.test(updates.phone)) throw new AppError('Enter a valid phone number', 400);
  Object.assign(req.user, updates);
  await req.user.save();
  res.json({ success: true, user: req.user });
});

export const changePassword = asyncHandler(async (req, res) => {
  required(req.body, ['currentPassword', 'newPassword']);
  assertPassword(req.body.newPassword);
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(req.body.currentPassword))) throw new AppError('Current password is incorrect', 401);
  user.password = req.body.newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated' });
});

// Email delivery is simulated for the capstone: the reset link is returned in the response outside production.
export const forgotPassword = asyncHandler(async (req, res) => {
  required(req.body, ['email']);
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  const generic = { success: true, message: 'If that email exists, a reset link has been generated' };
  if (!user) return res.json(generic);
  const raw = crypto.randomBytes(24).toString('hex');
  user.resetTokenHash = crypto.createHash('sha256').update(raw).digest('hex');
  user.resetTokenExpires = Date.now() + 15 * 60 * 1000;
  await user.save({ validateBeforeSave: false });
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  res.json({
    ...generic,
    ...(process.env.NODE_ENV !== 'production' && { devResetLink: `${clientUrl}/reset-password/${raw}` }),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  required(req.body, ['password']);
  assertPassword(req.body.password);
  const hash = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: Date.now() } }).select('+resetTokenHash +resetTokenExpires');
  if (!user) throw new AppError('Reset link is invalid or has expired', 400);
  user.password = req.body.password;
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  res.json({ success: true, message: 'Password reset. You can now log in.' });
});

// ---- Saved addresses ----
export const addAddress = asyncHandler(async (req, res) => {
  const a = pick(req.body, ['label', 'fullName', 'phone', 'line1', 'line2', 'city', 'state', 'pincode', 'isDefault']);
  if (a.isDefault || req.user.addresses.length === 0) {
    req.user.addresses.forEach((x) => { x.isDefault = false; });
    a.isDefault = true;
  }
  req.user.addresses.push(a);
  await req.user.save();
  res.status(201).json({ success: true, addresses: req.user.addresses });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const addr = req.user.addresses.id(req.params.id);
  if (!addr) throw new AppError('Address not found', 404);
  const a = pick(req.body, ['label', 'fullName', 'phone', 'line1', 'line2', 'city', 'state', 'pincode', 'isDefault']);
  if (a.isDefault) req.user.addresses.forEach((x) => { x.isDefault = false; });
  addr.set(a);
  await req.user.save();
  res.json({ success: true, addresses: req.user.addresses });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const addr = req.user.addresses.id(req.params.id);
  if (!addr) throw new AppError('Address not found', 404);
  const wasDefault = addr.isDefault;
  addr.deleteOne();
  if (wasDefault && req.user.addresses[0]) req.user.addresses[0].isDefault = true;
  await req.user.save();
  res.json({ success: true, addresses: req.user.addresses });
});
