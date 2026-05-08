const express = require('express');
const router = express.Router();
const { adminMiddleware } = require('../../../middleware/auth');
const upload = require('../../../middleware/upload');

const {
    getSections,
    getSectionById,
    createSection,
    updateSection,
    deleteSection
} = require('../../../controllers/admin/categoryController');

// Protect all routes with adminAuth
router.use(adminMiddleware);

// CRUD routes
router.get('/', getSections);
router.get('/:sectionId', getSectionById);
router.post('/', upload.single('image'), createSection);
router.put('/:sectionId', upload.single('image'), updateSection);
router.delete('/:sectionId', deleteSection);

module.exports = router;
