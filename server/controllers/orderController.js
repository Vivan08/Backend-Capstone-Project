import crypto from 'crypto';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { pick } from '../utils/helpers.js';

const FREE_SHIPPING_ABOVE = 5000;
const SHIPPING_FEE = 99;
const TAX_RATE = 0.18;
const ADDRESS_FIELDS = ['fullName', 'phone', 'line1', 'line2', 'city', 'state', 'pincode'];

// Allowed admin transitions
const NEXT = { Placed: ['Confirmed', 'Cancelled'], Confirmed: ['Shipped', 'Cancelled'], Shipped: ['Delivered'], Delivered: [], Cancelled: [] };

export const calcTotals = (itemsPrice) => {
  const shippingPrice = itemsPrice >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const taxPrice = Math.round(itemsPrice * TAX_RATE);
  return { itemsPrice, shippingPrice, taxPrice, totalPrice: itemsPrice + shippingPrice + taxPrice };
};

const makeOrderNumber = () => `TC-${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

async function restoreStock(order) {
  await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));
}

export const createOrder = asyncHandler(async (req, res) => {
  const paymentMethod = ['CARD', 'UPI', 'COD'].includes(req.body.paymentMethod) ? req.body.paymentMethod : 'CARD';

  let address;
  if (req.body.addressId) {
    const saved = req.user.addresses.id(req.body.addressId);
    if (!saved) throw new AppError('Selected address not found', 404);
    address = pick(saved.toObject(), ADDRESS_FIELDS);
  } else if (req.body.address) {
    address = pick(req.body.address, ADDRESS_FIELDS);
    const missing = ['fullName', 'phone', 'line1', 'city', 'state', 'pincode'].filter((f) => !String(address[f] || '').trim());
    if (missing.length) throw new AppError(`Address is missing: ${missing.join(', ')}`, 400);
    if (!/^[0-9]{6}$/.test(address.pincode)) throw new AppError('Pincode must be 6 digits', 400);
    if (!/^[0-9+\-\s]{10,15}$/.test(address.phone)) throw new AppError('Enter a valid phone number', 400);
  } else {
    throw new AppError('Please select or add a delivery address', 400);
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) throw new AppError('Your cart is empty', 400);

  // Validate every line against live product data (never trust client prices).
  const lines = cart.items.map((i) => {
    const p = i.product;
    if (!p || p.status !== 'active') throw new AppError('A product in your cart is no longer available', 409);
    if (p.stock < i.quantity) throw new AppError(`Only ${p.stock} unit(s) of "${p.name}" left in stock`, 409);
    return { product: p._id, name: p.name, image: p.images?.[0] || '', price: p.price, quantity: i.quantity, variant: i.variant };
  });

  // Atomically reserve stock; roll back everything if any line fails (handles two buyers racing).
  const reserved = [];
  try {
    for (const l of lines) {
      const r = await Product.updateOne({ _id: l.product, stock: { $gte: l.quantity } }, { $inc: { stock: -l.quantity } });
      if (r.modifiedCount === 0) throw new AppError(`"${l.name}" just went out of stock. Please review your cart.`, 409);
      reserved.push(l);
    }
  } catch (err) {
    await Promise.all(reserved.map((l) => Product.updateOne({ _id: l.product }, { $inc: { stock: l.quantity } })));
    throw err;
  }

  const itemsPrice = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const order = await Order.create({
    orderNumber: makeOrderNumber(),
    user: req.user._id,
    items: lines,
    address,
    ...calcTotals(itemsPrice),
    paymentMethod,
    paymentStatus: 'Pending',
    orderStatus: 'Placed',
    statusHistory: [{ status: 'Placed' }],
  });
  cart.items = [];
  await cart.save();
  res.status(201).json({ success: true, order });
});

// MOCK payment: no card data is ever received or stored. `simulateFailure` lets you demo the failure path.
export const payOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new AppError('Order not found', 404);
  if (order.orderStatus === 'Cancelled') throw new AppError('This order was cancelled', 409);
  if (order.paymentStatus === 'Paid') throw new AppError('This order is already paid', 409);
  const method = ['CARD', 'UPI', 'COD'].includes(req.body.method) ? req.body.method : order.paymentMethod;
  order.paymentMethod = method;

  if (method === 'COD') {
    order.paymentStatus = 'Pending';
    order.paymentRef = `COD-${order.orderNumber}`;
  } else if (req.body.simulateFailure) {
    order.paymentStatus = 'Failed';
  } else {
    order.paymentStatus = 'Paid';
    order.paymentRef = `MOCK-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
  }
  await order.save();
  res.json({ success: true, order, message: order.paymentStatus === 'Failed' ? 'Test payment failed. You can retry.' : 'Test payment recorded' });
});

export const myOrders = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = 10;
  const filter = { user: req.user._id };
  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit);
  res.json({ success: true, orders, page, pages: Math.ceil(total / limit), total });
});

export const getOrder = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== 'admin') filter.user = req.user._id; // ownership check
  const order = await Order.findOne(filter).populate('user', 'name email');
  if (!order) throw new AppError('Order not found', 404);
  res.json({ success: true, order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new AppError('Order not found', 404);
  if (!['Placed', 'Confirmed'].includes(order.orderStatus)) throw new AppError(`An order that is ${order.orderStatus.toLowerCase()} cannot be cancelled`, 409);
  await restoreStock(order);
  order.orderStatus = 'Cancelled';
  if (order.paymentStatus === 'Paid') order.paymentStatus = 'Refunded';
  order.statusHistory.push({ status: 'Cancelled' });
  await order.save();
  res.json({ success: true, order });
});

// ---- Admin ----
export const adminListOrders = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = 15;
  const filter = {};
  if (req.query.status && ORDER_STATUSES.includes(req.query.status)) filter.orderStatus = req.query.status;
  if (req.query.q) filter.orderNumber = new RegExp(String(req.query.q).trim().replace(/[^\w-]/g, ''), 'i');
  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter).populate('user', 'name email').sort('-createdAt').skip((page - 1) * limit).limit(limit);
  res.json({ success: true, orders, page, pages: Math.ceil(total / limit), total });
});

export const adminUpdateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) throw new AppError(`Status must be one of: ${ORDER_STATUSES.join(', ')}`, 400);
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);
  if (!NEXT[order.orderStatus].includes(status)) throw new AppError(`Cannot move an order from ${order.orderStatus} to ${status}`, 409);
  if (status === 'Cancelled') {
    await restoreStock(order);
    if (order.paymentStatus === 'Paid') order.paymentStatus = 'Refunded';
  }
  if (status === 'Delivered' && order.paymentMethod === 'COD') order.paymentStatus = 'Paid';
  order.orderStatus = status;
  order.statusHistory.push({ status });
  await order.save();
  res.json({ success: true, order });
});
