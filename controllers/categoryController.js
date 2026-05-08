const CategorySection = require('../models/CategorySection');

// Get all sections
const getSections = async (req, res) => {
  try {
    const sections = await CategorySection.find({ isActive: true }).sort({ priority: 1 });
    res.status(200).json({ success: true, sections });
  } catch (error) {
    console.error('Get Sections Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Create a new section
const createSection = async (req, res) => {
  try {
    const { name, slug, description, image, priority, categories } = req.body;

    const existing = await CategorySection.findOne({ slug });
    if (existing) return res.status(409).json({ success: false, message: 'Slug already exists' });

    const newSection = new CategorySection({
      name, slug, description, image, priority, categories
    });

    await newSection.save();

    res.status(201).json({ success: true, message: 'Section created', section: newSection });
  } catch (error) {
    console.error('Create Section Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

//Update section
const updateSection = async (req, res) => {
  try {
    const { sectionId } = req.params;
    const updates = req.body;

    const section = await CategorySection.findById(sectionId);
    if (!section) return res.status(404).json({ success: false, message: 'Section not found' });

    Object.assign(section, updates, { updatedAt: new Date() });
    await section.save();

    res.status(200).json({ success: true, message: 'Section updated', section });
  } catch (error) {
    console.error('Update Section Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Delete / deactivate section (soft delete)
const deleteSection = async (req, res) => {
  try {
    const { sectionId } = req.params;

    const section = await CategorySection.findById(sectionId);
    if (!section) return res.status(404).json({ success: false, message: 'Section not found' });

    section.isActive = false;
    await section.save();

    res.status(200).json({ success: true, message: 'Section deactivated' });
  } catch (error) {
    console.error('Delete Section Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getSections,
  createSection,
  updateSection,
  deleteSection
};
