const mongoose = require("mongoose");

const homepageBlockSchema = new mongoose.Schema(
  {
    sectionTitle: String,
    sectionSlug: String,
    sectionImage: String,
    displayOrder: Number,
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// ✅ Virtual field to populate tiles based on HomepageTile.block
homepageBlockSchema.virtual("tiles", {
  ref: "HomepageTile",
  localField: "_id",
  foreignField: "block",
});

// ✅ Enable virtuals in JSON and Object output
homepageBlockSchema.set("toObject", { virtuals: true });
homepageBlockSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("HomepageBlock", homepageBlockSchema);
