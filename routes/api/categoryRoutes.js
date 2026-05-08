const express = require('express');
const router = express.Router();
const {
  getSections,
  createSection,
  updateSection,
  deleteSection
} = require('../../controllers/categoryController');

// Public - Get all sections
router.get('/', getSections);

// Admin Routes - CRUD (Protect these with auth & admin middleware)
router.post('/', createSection);            // Create section
router.put('/:sectionId', updateSection);   // Update section
router.delete('/:sectionId', deleteSection);// Soft delete section

module.exports = router;
