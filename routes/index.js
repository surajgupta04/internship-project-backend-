const express = require("express");
const router = express.Router();
const apiRoutes = require("./api/index.js");
const inquiryRoutes = require("./inquiry.js");
// All API routes
router.use("/api", apiRoutes);

//inquiry routes
router.use("/inquiry", inquiryRoutes);

// Test route
router.get("/example", (req, res) => {
  res.send("Example route working ✅");
});

//for login sub routes
const authRoutes = require("./api/auth.js");
router.use("/auth", authRoutes);

// address routes
const addressRoutes = require("./address");
router.use("/address", addressRoutes);

//product route
const productRoutes = require("./productRoute");
router.use("/product", productRoutes);



// Health check route
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy 🚀",
    uptime: process.uptime(),
    timestamp: new Date(),
  });
});



module.exports = router;
