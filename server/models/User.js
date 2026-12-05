import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const addressSchema = new mongoose.Schema({
  label: { type: String, default: 'Home', trim: true, maxlength: 30 },
  fullName: { type: String, required: [true, 'Address full name is required'], trim: true },
  phone: { type: String, required: [true, 'Address phone is required'], match: [/^[0-9+\-\s]{10,15}$/, 'Enter a valid phone number'] },
  line1: { type: String, required: [true, 'Address line 1 is required'], trim: true },
  line2: { type: String, trim: true, default: '' },
  city: { type: String, required: [true, 'City is required'], trim: true },
  state: { type: String, required: [true, 'State is required'], trim: true },
  pincode: { type: String, required: [true, 'Pincode is required'], match: [/^[0-9]{6}$/, 'Pincode must be 6 digits'] },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    phone: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    addresses: [addressSchema],
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toJSON = function () {
  const o = this.toObject();
  delete o.password;
  delete o.resetTokenHash;
  delete o.resetTokenExpires;
  delete o.__v;
  return o;
};

export default mongoose.model('User', userSchema);
