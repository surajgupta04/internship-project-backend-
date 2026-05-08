const mongoose = require("mongoose");

const termsSchema = new mongoose.Schema(
  {
    title: { type: String, default: "Terms and Conditions" },
    version: { type: String, default: "v1.0" },
    content: { type: String, required: true },
    updatedBy: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Terms", termsSchema);
