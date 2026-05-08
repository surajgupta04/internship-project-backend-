const Cart = require("../models/Cart");
const Product = require("../models/Product");

// Helper function to get populated cart with null product filtering
const getPopulatedCart = async (userId) => {
    const cart = await Cart.findOne({ user: userId }).populate("items.product");
    
    if (!cart) {
        return null;
    }

    // Filter out items with null products and save if changes were made
    const initialItemCount = cart.items.length;
    cart.items = cart.items.filter(item => item.product !== null);
    
    // If we removed any null products, save the cart
    if (cart.items.length !== initialItemCount) {
        await cart.save();
        console.log(`Removed ${initialItemCount - cart.items.length} null products from cart for user ${userId}`);
    }
    
    return cart;
};


// Add product to cart
exports.addToCart = async (req, res) => {
    try {
        const { productId, size, sizeLabel, quantity } = req.body;
        const userId = req.user.userId;

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = new Cart({ user: userId, items: [] });
        }

        // Check if the product with the same size already exists in the cart
        const existingItem = cart.items.find(
            (item) => item.product.toString() === productId && item.size === size
        );

        if (existingItem) {
            // Update quantity if the item already exists
            existingItem.quantity += quantity;
        } else {
            // Add new item to the cart
            cart.items.push({ product: productId, size, sizeLabel, quantity });
        }

        await cart.save();
        
        // Get populated cart before sending response
        const populatedCart = await getPopulatedCart(userId);
        
        res.status(200).json({ success: true, cart: populatedCart });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to add to cart", error: err.message });
    }
};

// Get user's cart
exports.getCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const cart = await getPopulatedCart(userId);

        res.status(200).json({ success: true, cart });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to fetch cart", error: err.message });
    }
};

// Remove product from cart
exports.removeFromCart = async (req, res) => {
    try {
        const { productId } = req.body; // This is the cart item's _id
        const userId = req.user.userId;

        const cart = await Cart.findOne({ user: userId });

        if (cart) {
            // Filter out the item with the matching cart item's _id
            cart.items = cart.items.filter(
                (item) => item._id.toString() !== productId
            );
            await cart.save();
        }

        // Get populated cart before sending response
        const populatedCart = await getPopulatedCart(userId);
        
        res.status(200).json({ success: true, cart: populatedCart });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to remove from cart", error: err.message });
    }
};
// Update item quantity in cart
exports.updateCartItem = async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body;
        const userId = req.user.userId;

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({ success: false, message: "Cart not found" });
        }

        const item = cart.items.id(itemId);

        if (!item) {
            return res.status(404).json({ success: false, message: "Item not found in cart" });
        }

        // Check stock availability
        const product = await Product.findById(item.product);
        const sizeStock = product.sizes.find((size) => size.size === item.size);

        if (!sizeStock || sizeStock.count < quantity) {
            return res.status(400).json({
                success: false,
                message: "Insufficient stock available",
            });
        }

        item.quantity = quantity;
        await cart.save();

        // Get populated cart before sending response
        const populatedCart = await getPopulatedCart(userId);

        res.status(200).json({ success: true, cart: populatedCart });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to update cart item", error: err.message });
    }
};

// Clear entire cart
exports.clearCart = async (req, res) => {
    try {
        const userId = req.user.userId;

        const cart = await Cart.findOne({ user: userId });

        if (cart) {
            cart.items = [];
            await cart.save();
        }

        // Get populated cart before sending response
        const populatedCart = await getPopulatedCart(userId);

        res.status(200).json({ 
            success: true, 
            message: "Cart cleared successfully",
            cart: populatedCart 
        });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to clear cart", error: err.message });
    }
};