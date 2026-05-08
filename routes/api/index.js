const express = require('express');
const router = express.Router();

// Import route files
const authRoutes = require('./auth');
const userRoutes = require('./auth');
const adminAuthRoutes = require('./adminAuthRoutes');
const categories = require('./categoryRoutes');
const adminCategory = require('./admin/categoryRoutes');
const productRoutes = require("../productRoute");
const navigationRoutes = require("./navigationRoute");

const carouselRoutes = require("./carouselroute");
const bannerRoutes = require("./bannerRoute");
const homepageBlockRoutes = require("./homepageBlockRoute");
const homepageTileRoutes = require("./homepageTileRoute");
const termsRoutes = require("./termsRoute");
const privacyPolicyRoutes = require("./privacyPolicyRoute");
const notificationRoutes = require("./notificationRoute");
const returnPolicyRoutes = require("./returnPolicyRoutes");


// Use return policy routes
router.use("/return-policy", returnPolicyRoutes);
// Notification route
router.use("/notifications", notificationRoutes);
// Privacy Policy route
router.use("/privacy-policy", privacyPolicyRoutes);
// Terms and Conditions route
router.use("/term-condition", termsRoutes);
// Homepage Tile route
router.use("/homepagetiles", homepageTileRoutes);
// Homepage Block route
router.use("/homepageblocks", homepageBlockRoutes);
// Banner route
router.use("/banners", bannerRoutes);
// Carousel Image route
router.use('/carousel', carouselRoutes);

//navigation route
router.use("/navigation", navigationRoutes);
//product route
router.use("/product", productRoutes);
// Use routes with proper prefixes
router.use('/auth', authRoutes); // All auth routes will be under /api/auth
router.use('/admin/users', userRoutes); // Admin user management routes
router.use('/admin/auth', adminAuthRoutes); // Admin authentication routes like register, login etc.
router.use('/categories', categories)
router.use('/admin/categories', adminCategory)

// Default route
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Clothing Store API is working!',
    version: '1.0',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;