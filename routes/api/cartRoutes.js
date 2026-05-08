const express = require("express");
const router = express.Router();
const {
  addToCart,
  getCart,
  removeFromCart,
  updateCartItem,
  clearCart,
} = require("../../controllers/cartController");
const { authMiddleware } = require("../../middleware/auth");

// Add to cart
router.post("/add", authMiddleware, addToCart);

// Get cart
router.get("/", authMiddleware, getCart);

// Remove from cart
router.post("/remove", authMiddleware, removeFromCart);

// Update item quantity in cart
router.put("/update/:itemId", authMiddleware, updateCartItem);

// Clear entire cart
router.delete("/clear", authMiddleware, clearCart);

module.exports = router;
