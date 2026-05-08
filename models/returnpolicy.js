const mongoose = require("mongoose");

const returnPolicySchema = new mongoose.Schema(
  {
    docType: {
      type: String,
      required: true,
      enum: ["return-policy"], // restrict to only return-policy for clarity
    },
    policyTitle: {
      type: String,
      required: true,
      default: "Return & Refund Policy",
    },
    policyVersion: {
      type: String,
      default: "v1.0",
    },
    policyContent: {
      type: String,
      required: true, // HTML or Markdown
    },
    updatedBy: {
      type: String, // e.g., "superadmin"
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ReturnPolicy", returnPolicySchema);
