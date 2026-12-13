import mongoose from 'mongoose';

const dishSchema = new mongoose.Schema({
  code: {
    type: String,
    unique: true
  },
  name: {
    en: String,
    fa: String,
    ar: String
  },
  slug: {
    type: String,
    unique: true,
    sparse: true
  },
  category: {
    type: String,
    // 'dessert' added: the admin form already offers "دسرها" but the old enum rejected it
    enum: ['breakfast', 'main', 'combo', 'appetizer', 'drinks', 'dessert'],
    required: true
  },
  price: Number,
  // قیمت قبلی: وقتی قیمت عوض می‌شود، قیمت قدیمی اینجا می‌ماند و در سایت خط‌خورده نشان داده می‌شود
  oldPrice: { type: Number, default: null },
  priceChangedAt: { type: Date, default: null },
  unit: String,
  weight: String,
  description: {
    en: String,
    fa: String,
    ar: String
  },
  inStock: {
    type: Boolean,
    default: true
  },
  images: [String],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const Dish = mongoose.model('Dish', dishSchema);
export default Dish;
