const Coupon = require("../models/CouponModel");
const CouponUsage = require("../models/CouponUsageModel");
const Cart = require("../models/Cart");

// Admin: Create coupon
exports.createCoupon = async (req, res) => {
  try {
    const { code, discountType, discountValue, minOrderAmount, maxDiscountAmount, expiryDate } = req.body;

    const coupon = new Coupon({
      code: code.toUpperCase(),
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscountAmount,
      expiryDate,
      createdBy: req.adminId
    });

    await coupon.save();
    res.status(201).json({ success: true, coupon });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to create coupon." });
  }
};

// Admin: Update coupon
exports.updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!coupon) return res.status(404).json({ success: false, message: "Coupon not found." });

    res.status(200).json({ success: true, coupon });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update coupon." });
  }
};

// Admin: Delete coupon
exports.deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: "Coupon not found." });

    res.status(200).json({ success: true, message: "Coupon deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to delete coupon." });
  }
};

// User: Get active coupons
exports.getActiveCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({
      isActive: true,
      expiryDate: { $gte: new Date() }
    }).select("code discountType discountValue minOrderAmount maxDiscountAmount expiryDate");

    res.status(200).json({ success: true, coupons });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch coupons." });
  }
};

// User: Apply coupon to cart
exports.applyCouponToCart = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { couponCode } = req.body;

    const cart = await Cart.findOne({ user: userId }).populate("items.product", "price");
    if (!cart || cart.items.length === 0) return res.status(400).json({ success: false, message: "Cart is empty." });

    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (!coupon || new Date() > coupon.expiryDate) return res.status(400).json({ success: false, message: "Invalid or expired coupon." });

    const alreadyUsed = await CouponUsage.findOne({ user: userId, coupon: coupon._id });
    if (alreadyUsed) return res.status(400).json({ success: false, message: "Coupon already used." });

    let cartTotal = cart.items.reduce((sum, item) => {
      return sum + item.product.price * item.quantity;
    }, 0);

    if (cartTotal < coupon.minOrderAmount) {
      return res.status(400).json({ success: false, message: `Minimum order amount is ₹${coupon.minOrderAmount}` });
    }

    let discount = coupon.discountType === "percentage"
      ? (cartTotal * coupon.discountValue) / 100
      : coupon.discountValue;

    if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
      discount = coupon.maxDiscountAmount;
    }

    const finalAmount = cartTotal - discount;

    await new CouponUsage({ user: userId, coupon: coupon._id }).save();

    res.status(200).json({
      success: true,
      cartTotal,
      discount,
      finalAmount,
      couponApplied: coupon.code
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to apply coupon." });
  }
};
