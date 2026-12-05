import Category from '../models/Category.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { required, slugify, pick } from '../utils/helpers.js';

export const listCategories = asyncHandler(async (req, res) => {
  const counts = await Product.aggregate([{ $match: { status: 'active' } }, { $group: { _id: '$category', n: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  const cats = await Category.find().sort('name').lean();
  res.json({ success: true, categories: cats.map((c) => ({ ...c, productCount: map[String(c._id)] || 0 })) });
});

export const createCategory = asyncHandler(async (req, res) => {
  required(req.body, ['name']);
  const category = await Category.create({ ...pick(req.body, ['name', 'description', 'icon']), slug: slugify(req.body.name) });
  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  const updates = pick(req.body, ['name', 'description', 'icon']);
  if (updates.name) category.slug = slugify(updates.name);
  category.set(updates);
  await category.save();
  res.json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  if (await Product.exists({ category: category._id })) {
    throw new AppError('Cannot delete a category that still has products. Move or delete them first.', 409);
  }
  await category.deleteOne();
  res.json({ success: true, message: 'Category deleted' });
});
