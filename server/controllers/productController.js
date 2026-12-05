import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { escapeRegex, slugify, pick, required } from '../utils/helpers.js';

const SORTS = {
  newest: { createdAt: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  rating: { ratingAvg: -1, numReviews: -1 },
  name: { name: 1 },
};
const FIELDS = ['name', 'brand', 'description', 'price', 'mrp', 'category', 'images', 'stock', 'variants', 'specs', 'status', 'featured'];

async function uniqueSlug(name, ignoreId) {
  const base = slugify(name) || 'product';
  let slug = base, i = 1;
  while (await Product.exists({ slug, ...(ignoreId && { _id: { $ne: ignoreId } }) })) slug = `${base}-${++i}`;
  return slug;
}

export const listProducts = asyncHandler(async (req, res) => {
  const { q, category, brand, minPrice, maxPrice, inStock, featured, sort = 'newest' } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 50);
  const filter = {};

  const isAdmin = req.user?.role === 'admin';
  if (!(isAdmin && req.query.all === 'true')) filter.status = 'active';

  if (q) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ name: rx }, { brand: rx }, { description: rx }];
  }
  if (category) {
    const cat = mongoose.isValidObjectId(category)
      ? await Category.findById(category)
      : await Category.findOne({ slug: category });
    if (!cat) return res.json({ success: true, products: [], page, pages: 0, total: 0 });
    filter.category = cat._id;
  }
  if (brand) filter.brand = { $in: String(brand).split(',').map((b) => new RegExp(`^${escapeRegex(b.trim())}$`, 'i')) };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice && !isNaN(minPrice)) filter.price.$gte = Number(minPrice);
    if (maxPrice && !isNaN(maxPrice)) filter.price.$lte = Number(maxPrice);
  }
  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (featured === 'true') filter.featured = true;

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort(SORTS[sort] || SORTS.newest)
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();
  res.json({ success: true, products, page, pages: Math.ceil(total / limit), total });
});

export const listBrands = asyncHandler(async (req, res) => {
  const brands = await Product.distinct('brand', { status: 'active' });
  res.json({ success: true, brands: brands.sort() });
});

export const getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
  const product = await Product.findOne(query).populate('category', 'name slug');
  if (!product || (product.status !== 'active' && req.user?.role !== 'admin')) throw new AppError('Product not found', 404);
  res.json({ success: true, product });
});

export const createProduct = asyncHandler(async (req, res) => {
  required(req.body, ['name', 'brand', 'description', 'price', 'category']);
  if (!(await Category.exists({ _id: req.body.category }))) throw new AppError('Selected category does not exist', 400);
  const data = pick(req.body, FIELDS);
  const product = await Product.create({ ...data, slug: await uniqueSlug(data.name) });
  res.status(201).json({ success: true, product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  const data = pick(req.body, FIELDS);
  if (data.category && !(await Category.exists({ _id: data.category }))) throw new AppError('Selected category does not exist', 400);
  if (data.name && data.name !== product.name) product.slug = await uniqueSlug(data.name, product._id);
  product.set(data);
  await product.save();
  res.json({ success: true, product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  await Review.deleteMany({ product: product._id });
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted' });
});

// ---- Reviews ----
export const listReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.id }).populate('user', 'name').sort('-createdAt').limit(50);
  res.json({ success: true, reviews });
});

export const upsertReview = asyncHandler(async (req, res) => {
  required(req.body, ['rating']);
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new AppError('Rating must be a whole number from 1 to 5', 400);
  if (!(await Product.exists({ _id: req.params.id }))) throw new AppError('Product not found', 404);
  const review = await Review.findOneAndUpdate(
    { user: req.user._id, product: req.params.id },
    { rating, comment: (req.body.comment || '').slice(0, 1000) },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  await Review.recalc(req.params.id);
  res.status(201).json({ success: true, review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.reviewId);
  if (!review) throw new AppError('Review not found', 404);
  if (String(review.user) !== String(req.user._id) && req.user.role !== 'admin') throw new AppError('You can only delete your own review', 403);
  await review.deleteOne();
  await Review.recalc(review.product);
  res.json({ success: true, message: 'Review deleted' });
});
