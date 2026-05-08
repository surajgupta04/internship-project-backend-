const mongoose = require("mongoose");

const homepageTileSchema = new mongoose.Schema(
  {
    label: String,
    tileSlug: String,
    tileImage: String,
    promoText: String,
    seoHeading: String,
    seoSummary: String,
    seoKeywords: [String],

    
    block: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HomepageBlock",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("HomepageTile", homepageTileSchema);
