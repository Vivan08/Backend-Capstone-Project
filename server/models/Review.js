import mongoose from 'mongoose';
import Product from './Product.js';

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    rating: { type: Number, required: [true, 'Rating is required'], min: [1, 'Rating must be 1-5'], max: [5, 'Rating must be 1-5'] },
    comment: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: true }
);
reviewSchema.index({ user: 1, product: 1 }, { unique: true });

reviewSchema.statics.recalc = async function (productId) {
  const [agg] = await this.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, n: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(productId, {
    ratingAvg: agg ? Math.round(agg.avg * 10) / 10 : 0,
    numReviews: agg ? agg.n : 0,
  });
};

export default mongoose.model('Review', reviewSchema);
