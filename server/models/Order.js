import mongoose from 'mongoose';

export const ORDER_STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        image: String,
        price: Number,
        quantity: Number,
        variant: String,
        _id: false,
      },
    ],
    address: {
      fullName: String, phone: String, line1: String, line2: String,
      city: String, state: String, pincode: String,
    },
    itemsPrice: Number,
    shippingPrice: Number,
    taxPrice: Number,
    totalPrice: Number,
    paymentMethod: { type: String, enum: ['CARD', 'UPI', 'COD'], default: 'CARD' },
    paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed', 'Refunded'], default: 'Pending' },
    paymentRef: String,
    orderStatus: { type: String, enum: ORDER_STATUSES, default: 'Placed' },
    statusHistory: [{ status: String, at: { type: Date, default: Date.now }, _id: false }],
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
