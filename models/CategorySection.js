const mongoose = require('mongoose');

// Category Schema
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, trim: true, unique: true },
  image: { type: String },           // Category image
  link: { type: String, default: '#' }, // Navigation link
  discount: { type: String, default: '' }, // Discount text
  isActive: { type: Boolean, default: true }, // For soft delete or hiding
  metaTitle: { type: String },       // SEO
  metaDescription: { type: String }, // SEO
  metaKeywords: [String],            // SEO
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Section Schema
const sectionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, trim: true, unique: true },
  description: { type: String },     // Optional description
  image: { type: String },           // Optional banner image
  categories: [categorySchema],      // Embedded categories
  isActive: { type: Boolean, default: true }, // For hiding section temporarily
  priority: { type: Number, default: 0 }, // For sorting on frontend
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('CategorySection', sectionSchema);
