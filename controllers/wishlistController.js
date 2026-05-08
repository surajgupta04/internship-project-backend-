const Wishlist = require("../models/Wishlist");

// Add product to wishlist
exports.addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user.userId;

    // Validate productId
    if (!productId) {
      return res.status(400).json({ success: false, message: "Product ID is required" });
    }

    let wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      wishlist = new Wishlist({ user: userId, products: [productId] });
    } else {
      // Clean any existing null values first
      wishlist.products = wishlist.products.filter(id => id !== null);
      
      // Add product if not already present
      if (!wishlist.products.includes(productId)) {
        wishlist.products.push(productId);
      }
    }

    await wishlist.save();
    res.status(200).json({ success: true, wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to add to wishlist", error: err.message });
  }
};

// Remove product from wishlist
exports.removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user.userId;

    // Validate productId
    if (!productId) {
      return res.status(400).json({ success: false, message: "Product ID is required" });
    }

    const wishlist = await Wishlist.findOne({ user: userId });

    if (wishlist) {
      // Clean null values and remove the target product
      wishlist.products = wishlist.products.filter(
        (id) => id !== null && id.toString() !== productId
      );
      await wishlist.save();
    }

    res.status(200).json({ success: true, wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to remove from wishlist", error: err.message });
  }
};

// Get user's wishlist
exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user.userId;
    let wishlist = await Wishlist.findOne({ user: userId }).populate("products");

    // Clean null products if they exist
    if (wishlist && wishlist.products.some(product => product === null)) {
      wishlist.products = wishlist.products.filter(product => product !== null);
      await wishlist.save();
      // Repopulate after cleaning
      wishlist = await Wishlist.findOne({ user: userId }).populate("products");
    }

    res.status(200).json({ success: true, wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch wishlist", error: err.message });
  }
};

// Check if product is in wishlist
exports.isProductInWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user.userId;

    const wishlist = await Wishlist.findOne({ user: userId });

    if (wishlist) {
      // Clean null values first
      const validProducts = wishlist.products.filter(id => id !== null);
      const isWishlisted = validProducts.includes(productId);
      
      // If we cleaned any nulls, save the cleaned version
      if (validProducts.length !== wishlist.products.length) {
        wishlist.products = validProducts;
        await wishlist.save();
      }

      if (isWishlisted) {
        return res.status(200).json({ success: true, isWishlisted: true });
      }
    }

    res.status(200).json({ success: true, isWishlisted: false });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to check wishlist status", error: err.message });
  }
};