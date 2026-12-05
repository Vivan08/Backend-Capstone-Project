import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Wishlist from '../models/Wishlist.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

const MAX_QTY = 10;

async function loadCart(userId) {
  const cart = (await Cart.findOne({ user: userId }).populate({ path: 'items.product', select: 'name slug price mrp images stock status brand' })) || { items: [] };
  // Drop lines whose product was removed/unpublished.
  const items = cart.items.filter((i) => i.product && i.product.status === 'active').map((i) => ({
    _id: i._id,
    product: i.product,
    quantity: i.quantity,
    variant: i.variant,
    lineTotal: i.product.price * i.quantity,
    outOfStock: i.product.stock < i.quantity,
  }));
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  return { items, subtotal, count: items.reduce((s, i) => s + i.quantity, 0) };
}

export const getCart = asyncHandler(async (req, res) => res.json({ success: true, cart: await loadCart(req.user._id) }));

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, variant = '' } = req.body;
  const quantity = parseInt(req.body.quantity) || 1;
  if (quantity < 1) throw new AppError('Quantity must be at least 1', 400);
  const product = await Product.findById(productId);
  if (!product || product.status !== 'active') throw new AppError('Product not found', 404);
  if (product.variants.length && !variant) throw new AppError('Please choose all product options', 400);
  if (product.stock < 1) throw new AppError('This product is out of stock', 409);

  const cart = (await Cart.findOne({ user: req.user._id })) || new Cart({ user: req.user._id, items: [] });
  const line = cart.items.find((i) => String(i.product) === String(productId) && i.variant === variant);
  const newQty = (line?.quantity || 0) + quantity;
  if (newQty > Math.min(MAX_QTY, product.stock)) {
    throw new AppError(`Only ${Math.min(MAX_QTY, product.stock)} unit(s) available per order for this product`, 409);
  }
  if (line) line.quantity = newQty;
  else cart.items.push({ product: productId, quantity, variant });
  await cart.save();
  res.status(201).json({ success: true, cart: await loadCart(req.user._id) });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const quantity = parseInt(req.body.quantity);
  if (!quantity || quantity < 1) throw new AppError('Quantity must be at least 1', 400);
  const cart = await Cart.findOne({ user: req.user._id });
  const line = cart?.items.id(req.params.itemId);
  if (!line) throw new AppError('Cart item not found', 404);
  const product = await Product.findById(line.product);
  if (!product) throw new AppError('Product no longer available', 404);
  if (quantity > Math.min(MAX_QTY, product.stock)) throw new AppError(`Only ${Math.min(MAX_QTY, product.stock)} unit(s) available`, 409);
  line.quantity = quantity;
  await cart.save();
  res.json({ success: true, cart: await loadCart(req.user._id) });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  const line = cart?.items.id(req.params.itemId);
  if (!line) throw new AppError('Cart item not found', 404);
  line.deleteOne();
  await cart.save();
  res.json({ success: true, cart: await loadCart(req.user._id) });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  res.json({ success: true, cart: await loadCart(req.user._id) });
});

// ---- Wishlist ----
export const getWishlist = asyncHandler(async (req, res) => {
  const wl = await Wishlist.findOne({ user: req.user._id }).populate({ path: 'products', match: { status: 'active' }, populate: { path: 'category', select: 'name slug' } });
  res.json({ success: true, products: wl?.products || [] });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!(await Product.exists({ _id: productId }))) throw new AppError('Product not found', 404);
  const wl = (await Wishlist.findOne({ user: req.user._id })) || new Wishlist({ user: req.user._id, products: [] });
  const idx = wl.products.findIndex((p) => String(p) === productId);
  if (idx >= 0) wl.products.splice(idx, 1);
  else wl.products.push(productId);
  await wl.save();
  res.json({ success: true, wishlisted: idx < 0, ids: wl.products.map(String) });
});

export const wishlistIds = asyncHandler(async (req, res) => {
  const wl = await Wishlist.findOne({ user: req.user._id });
  res.json({ success: true, ids: (wl?.products || []).map(String) });
});
