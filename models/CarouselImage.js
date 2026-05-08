// models/CarouselImage.js
const mongoose = require("mongoose");

const carouselImageSchema = new mongoose.Schema({
  url: {
    type: String,
    required: true,
  },
  mobileUrl: {
    type: String,
    required: true,
  },
  alt: {
    type: String,
    required: true,
    
  },
}, { timestamps: true });

module.exports = mongoose.model("CarouselImage", carouselImageSchema);
