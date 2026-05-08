const mongoose = require("mongoose");

const subcategorySchema = new mongoose.Schema({
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  productCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model("Subcategory", subcategorySchema);
