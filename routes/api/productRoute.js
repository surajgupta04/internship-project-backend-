const express = require("express");
const router = express.Router();
const {
  createProduct,
  getAllProducts,
  getProduct,
  updateProduct,
  deleteProduct
} = require("../../controllers/productController");

// Create
router.post("/", createProduct);

// Read
router.get("/", getAllProducts);
router.get("/:productId", getProduct);

// Update
router.put("/:id", updateProduct);

// Delete
router.delete("/:id", deleteProduct);

module.exports = router;
