import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { escapeRegex } from '../utils/helpers.js';

export const stats = asyncHandler(async (req, res) => {
  const since = new Date(); since.setDate(since.getDate() - 6); since.setHours(0, 0, 0, 0);
  const notCancelled = { orderStatus: { $ne: 'Cancelled' } };

  const [revenueAgg, orderCount, userCount, productCount, byStatus, daily, lowStock, recentOrders] = await Promise.all([
    Order.aggregate([{ $match: { ...notCancelled, paymentStatus: 'Paid' } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Order.aggregate([{ $group: { _id: '$orderStatus', n: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, ...notCancelled } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, orders: { $sum: 1 }, sales: { $sum: '$totalPrice' } } },
      { $sort: { _id: 1 } },
    ]),
    Product.find({ stock: { $lte: 5 } }).select('name stock').sort('stock').limit(8),
    Order.find().populate('user', 'name').sort('-createdAt').limit(6),
  ]);

  // Fill empty days so the chart always has 7 points.
  const dayMap = Object.fromEntries(daily.map((d) => [d._id, d]));
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(since); d.setDate(since.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    return { date: key, orders: dayMap[key]?.orders || 0, sales: dayMap[key]?.sales || 0 };
  });

  res.json({
    success: true,
    stats: {
      revenue: revenueAgg[0]?.total || 0,
      orders: orderCount,
      customers: userCount,
      products: productCount,
      byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.n])),
      last7,
      lowStock,
      recentOrders,
    },
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = 15;
  const filter = {};
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q.trim()), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const total = await User.countDocuments(filter);
  const users = await User.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit);
  res.json({ success: true, users, page, pages: Math.ceil(total / limit), total });
});

export const toggleUserActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  if (String(user._id) === String(req.user._id)) throw new AppError('You cannot deactivate your own account', 400);
  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });
  res.json({ success: true, user });
});
