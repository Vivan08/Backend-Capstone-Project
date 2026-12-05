import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 140 },
    slug: { type: String, unique: true, lowercase: true },
    brand: { type: String, required: [true, 'Brand is required'], trim: true },
    description: { type: String, required: [true, 'Description is required'], maxlength: 4000 },
    price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be greater than 0'] },
    mrp: { type: Number, min: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: [true, 'Category is required'] },
    images: { type: [String], default: [] },
    stock: { type: Number, required: [true, 'Stock is required'], min: [0, 'Stock cannot be negative'], default: 0 },
    variants: [{ name: { type: String, required: true }, options: [{ type: String }], _id: false }],
    specs: [{ key: String, value: String, _id: false }],
    status: { type: String, enum: ['active', 'draft'], default: 'active' },
    featured: { type: Boolean, default: false },
    ratingAvg: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', brand: 'text' });
productSchema.index({ category: 1, price: 1 });

export default mongoose.model('Product', productSchema);
