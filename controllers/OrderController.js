const Order = require("../models/OrderModel");

exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, totalAmount } = req.body;
    const userId = req.user.userId; // ✅ Consistent

    const newOrder = new Order({
      user: userId,
      items,
      shippingAddress,
      totalAmount,
      orderStatus: "placed"
    });

    console.log("Incoming order:", req.body);
    console.log("User:", req.user);

    await newOrder.save();
    res.status(201).json({ success: true, order: newOrder });
  } catch (err) {
    console.error("❌ Order creation error:", err);
    res.status(500).json({ success: false, message: "Order creation failed." });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const userId = req.user.userId; // ✅ FIXED

    const orders = await Order.find({ user: userId })
      .populate("items.product", "productName price images")
      .populate("shippingAddress");

    res.status(200).json({ success: true, orders });
  } catch (err) {
    console.error("❌ Failed to fetch orders:", err);
    res.status(500).json({ success: false, message: "Failed to fetch orders." });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const userId = req.user.userId; // ✅ FIXED

    const order = await Order.findOne({
      _id: req.params.id,
      user: userId
    })
      .populate("items.product")
      .populate("shippingAddress");

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    res.status(200).json({ success: true, order });
  } catch (err) {
    console.error("❌ Error fetching order:", err);
    res.status(500).json({ success: false, message: "Error fetching order." });
  }
};
