const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  topLevelId: { type: mongoose.Schema.Types.ObjectId, ref: "TopLevel", required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true }
}, { timestamps: true });

module.exports = mongoose.model("Category", categorySchema);
