const mongoose = require('mongoose');
const slugify = require('slugify');

const productSchema = new mongoose.Schema({
  store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, lowercase: true },
  description: { type: String },
  price: { type: Number, required: true, min: 0 },
  comparePrice: { type: Number, min: 0 },
  images: [{ url: String, alt: String, isPrimary: Boolean }],
  category: String,
  tags: [String],
  inventory: {
    quantity: { type: Number, default: 0 },
    trackInventory: { type: Boolean, default: true }
  },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false }
}, { timestamps: true });

productSchema.index({ store: 1, isActive: 1 });

productSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
