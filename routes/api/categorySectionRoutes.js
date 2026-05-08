// routes/categorySectionRoutes.js
const express = require("express");
const router = express.Router();
const { upload } = require("../../config/uploadS3");
const {
  createCategorySection,
  getAllCategorySections,
  getCategorySectionBySlug,
  addCategoryToSection,
  updateCategoryInSection,
  deleteCategoryFromSection,
  deleteCategorySection
} = require("../../controllers/categorySectionController");

// Create empty category section
router.post("/create", createCategorySection);

// Get all category sections
router.get("/", getAllCategorySections);

// Get category section by slug
router.get("/:slug", getCategorySectionBySlug);

// Add single category to section (ONE category per request)
router.post("/:sectionId/categories", upload.single("image"), addCategoryToSection);

// Update specific category in section
router.put("/:sectionId/categories/:categoryId", upload.single("image"), updateCategoryInSection);

// Delete specific category from section
router.delete("/:sectionId/categories/:categoryId", deleteCategoryFromSection);

// Delete entire category section
router.delete("/:id", deleteCategorySection);

module.exports = router;