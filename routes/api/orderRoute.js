const express = require("express");
const router = express.Router();
const {
  createOrder,
  getUserOrders,
  getOrderById,
} = require("../../controllers/OrderController");

const { authMiddleware } = require("../../middleware/auth");

router.post("/create", authMiddleware, createOrder);
router.get("/user", authMiddleware, getUserOrders);
router.get("/:id", authMiddleware, getOrderById);

module.exports = router;
