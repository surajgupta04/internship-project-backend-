const express = require("express");
const router = express.Router();
const {
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getActiveCoupons,
  applyCouponToCart
} = require("../../controllers/couponController");

const { authMiddleware, adminProtect } = require("../../middleware/auth");

// Admin-only routes
router.post("/create", adminProtect, createCoupon);
router.put("/:id", adminProtect, updateCoupon);
router.delete("/:id", adminProtect, deleteCoupon);

// User routes
router.get("/active", authMiddleware, getActiveCoupons);
router.post("/apply", authMiddleware, applyCouponToCart);

module.exports = router;
