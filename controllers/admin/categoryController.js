const CategorySection = require('../../models/CategorySection');

// GET all sections
const getSections = async (req, res) => {
  try {
    const sections = await CategorySection.find().sort({ priority: 1 });
    res.status(200).json({ success: true, sections });
  } catch (error) {
    console.error('Get Sections Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET section by ID
const getSectionById = async (req, res) => {
  try {
    const { sectionId } = req.params;
    const section = await CategorySection.findById(sectionId);
    if (!section) return res.status(404).json({ success: false, message: 'Section not found' });

    res.status(200).json({ success: true, section });
  } catch (error) {
    console.error('Get Section By ID Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// CREATE section
const createSection = async (req, res) => {
  try {
    const { name, slug, description, priority, categories } = req.body;
    const image = req.file?.location; // S3 image URL

    const newSection = new CategorySection({ name, slug, description, priority, categories, image });
    await newSection.save();

    res.status(201).json({ success: true, message: 'Section created', section: newSection });
  } catch (error) {
    console.error('Create Section Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// UPDATE section
const updateSection = async (req, res) => {
  try {
    const { sectionId } = req.params;
    const updates = req.body;
    if (req.file?.location) updates.image = req.file.location;

    const section = await CategorySection.findByIdAndUpdate(sectionId, updates, { new: true });
    if (!section) return res.status(404).json({ success: false, message: 'Section not found' });

    res.status(200).json({ success: true, message: 'Section updated', section });
  } catch (error) {
    console.error('Update Section Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// DELETE section (soft delete)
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
  getSectionById,
  createSection,
  updateSection,
  deleteSection
};
