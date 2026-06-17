const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:        { type: String, required: [true, 'Product name is required'], trim: true },
  description: { type: String, required: [true, 'Description is required'] },
  price:       { type: Number, required: [true, 'Price is required'], min: 0 },
  category:    { type: String, required: [true, 'Category is required'], trim: true },
  imageUrl:    { type: String, default: 'https://placehold.co/600x400/1a1a2e/ffffff?text=Product' },
  images:      [{ type: String }],
  stock:       { type: Number, required: true, default: 0, min: 0 },
  ratingAvg:   { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0 },
  brand:       { type: String, default: '' },
  tags:        [{ type: String }],
  featured:    { type: Boolean, default: false },
  discount:    { type: Number, default: 0, min: 0, max: 100 }, // percentage
  createdAt:   { type: Date, default: Date.now },
});

productSchema.index({ name: 'text', description: 'text', brand: 'text' });

module.exports = mongoose.model('Product', productSchema);
