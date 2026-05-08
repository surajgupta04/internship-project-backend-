const express = require("express");
const router = express.Router();
const {
  addToWishlist,
  removeFromWishlist,
  getWishlist,
  isProductInWishlist,
} = require("../../controllers/wishlistController");
const { authMiddleware } = require("../../middleware/auth");

// Add to wishlist
router.post("/add", authMiddleware, addToWishlist);

// Remove from wishlist
router.post("/remove", authMiddleware, removeFromWishlist);

// Get wishlist
router.get("/", authMiddleware, getWishlist);

// Check if product is in wishlist
router.get("/check/:productId", authMiddleware, isProductInWishlist);

module.exports = router;
