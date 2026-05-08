const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  brand: String,
  price: Number,
  originalPrice: Number,
  discount: Number,
  category: String,
  subCategory: String,
  productType: String,
  color: String,

  productDetails: {
    fabric: String,
    care: String,
    fit: String,
    sleeve: String,
    neck: String,
    pattern: String,
    rise: String,
    closure: String,
    wash: String,
    length: String,
    collar: String,
    work: String,
    blouse: String,
    occasion: String
  },

  sizes: [
    {
      size: String,
      sizeLabel: String,
      count: Number,
      inStock: Boolean
    }
  ],

  productDescription: String,
  features: [String],

  images: [
    {
      url: String,
      alt: String
    }
  ],

  rating: Number,
  reviewCount: Number,
  inStock: Boolean,
  isFeatured: Boolean,      
  isNewArrival: Boolean,
  tags: [String]
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);
