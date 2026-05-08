const mongoose = require("mongoose");

const InquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String },
    message: { type: String },
    orderNumber: { type: String },
    inquiryType: { type: String, enum: ["general", "order", "technical"], default: "general" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Inquiry", InquirySchema);
