// controllers/categorySectionController.js
const CategorySection = require("../models/CategorySection");
const { uploadToS3, deleteFromS3 } = require("../config/uploadS3");

// 1. Create empty category section (no categories initially)
exports.createCategorySection = async (req, res) => {
  try {
    const { name, slug } = req.body;
    
    // Check if section with same slug already exists
    const existingSection = await CategorySection.findOne({ slug });
    if (existingSection) {
      return res.status(400).json({ 
        success: false, 
        message: "Category section with this slug already exists" 
      });
    }

    // Create section with empty categories array
    const categorySection = new CategorySection({ 
      name, 
      slug, 
      categories: [] // Start with empty categories
    });
    
    const savedSection = await categorySection.save();
    
    res.status(201).json({ 
      success: true, 
      message: "Category section created successfully",
      categorySection: savedSection 
    });
  } catch (err) {
    console.error("Error creating category section:", err);
    res.status(500).json({ 
      success: false, 
      message: "Failed to create category section", 
      error: err.message 
    });
  }
};

// 2. Get all category sections
exports.getAllCategorySections = async (req, res) => {
  try {
    const categorySections = await CategorySection.find().sort({ createdAt: -1 });
    
    res.status(200).json({ 
      success: true, 
      count: categorySections.length,
      categorySections 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch category sections", 
      error: err.message 
    });
  }
};

// 3. Get single category section by slug
exports.getCategorySectionBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    
    const categorySection = await CategorySection.findOne({ slug });
    
    if (!categorySection) {
      return res.status(404).json({ 
        success: false, 
        message: "Category section not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      categorySection 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch category section", 
      error: err.message 
    });
  }
};

// 4. Add single category to section (ONE category per request)
exports.addCategoryToSection = async (req, res) => {
  try {
    const { sectionId } = req.params;
    const { name, slug } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Category image is required"
      });
    }

    // Check if category with same slug already exists in this section
    const existingSection = await CategorySection.findById(sectionId);
    if (!existingSection) {
      return res.status(404).json({
        success: false,
        message: "Category section not found"
      });
    }

    const existingCategory = existingSection.categories.find(
      cat => cat.slug === slug
    );
    
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: "Category with this slug already exists in this section"
      });
    }

    // Upload image to S3
    const imageUrl = await uploadToS3(req.file);

    const newCategory = {
      name,
      slug,
      image: imageUrl
    };

    // Add category to the section
    const updatedSection = await CategorySection.findByIdAndUpdate(
      sectionId,
      { $push: { categories: newCategory } },
      { new: true, runValidators: true }
    );

    res.status(201).json({
      success: true,
      message: "Category added successfully",
      category: newCategory,
      categorySection: updatedSection
    });
  } catch (err) {
    console.error("Error adding category:", err);
    
    // Clean up uploaded image if operation fails
    if (req.file) {
      try {
        await deleteFromS3(req.file.filename);
      } catch (cleanupError) {
        console.error("Cleanup error:", cleanupError);
      }
    }
    
    res.status(500).json({
      success: false,
      message: "Failed to add category",
      error: err.message
    });
  }
};

// 5. Update a specific category in a section
exports.updateCategoryInSection = async (req, res) => {
  try {
    const { sectionId, categoryId } = req.params;
    const { name } = req.body;

    const existingSection = await CategorySection.findById(sectionId);
    if (!existingSection) {
      return res.status(404).json({
        success: false,
        message: "Category section not found"
      });
    }

    const categoryToUpdate = existingSection.categories.id(categoryId);
    if (!categoryToUpdate) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    let imageUrl = categoryToUpdate.image;

    // If new image provided, upload and delete old one
    if (req.file) {
      // Delete old image from S3
      if (categoryToUpdate.image) {
        try {
          const key = categoryToUpdate.image.split('.amazonaws.com/')[1];
          await deleteFromS3(key);
        } catch (deleteError) {
          console.error("Error deleting old image:", deleteError);
        }
      }

      // Upload new image
      imageUrl = await uploadToS3(req.file);
    }

    // Update the category
    categoryToUpdate.name = name || categoryToUpdate.name;
    categoryToUpdate.image = imageUrl;

    const updatedSection = await existingSection.save();

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category: categoryToUpdate,
      categorySection: updatedSection
    });
  } catch (err) {
    console.error("Error updating category:", err);
    res.status(500).json({
      success: false,
      message: "Failed to update category",
      error: err.message
    });
  }
};

// 6. Delete a category from section
exports.deleteCategoryFromSection = async (req, res) => {
  try {
    const { sectionId, categoryId } = req.params;

    const existingSection = await CategorySection.findById(sectionId);
    if (!existingSection) {
      return res.status(404).json({
        success: false,
        message: "Category section not found"
      });
    }

    const categoryToDelete = existingSection.categories.id(categoryId);
    if (!categoryToDelete) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    // Delete image from S3
    if (categoryToDelete.image) {
      try {
        const key = categoryToDelete.image.split('.amazonaws.com/')[1];
        await deleteFromS3(key);
      } catch (deleteError) {
        console.error("Error deleting image from S3:", deleteError);
      }
    }

    // Remove category from array
    categoryToDelete.deleteOne();

    const updatedSection = await existingSection.save();

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
      categorySection: updatedSection
    });
  } catch (err) {
    console.error("Error deleting category:", err);
    res.status(500).json({
      success: false,
      message: "Failed to delete category",
      error: err.message
    });
  }
};

// 7. Delete entire category section
exports.deleteCategorySection = async (req, res) => {
  try {
    const { id } = req.params;

    const categorySection = await CategorySection.findById(id);
    
    if (!categorySection) {
      return res.status(404).json({ 
        success: false, 
        message: "Category section not found" 
      });
    }

    // Delete all category images from S3
    for (const category of categorySection.categories) {
      if (category.image) {
        try {
          const key = category.image.split('.amazonaws.com/')[1];
          await deleteFromS3(key);
        } catch (deleteError) {
          console.error("Error deleting image from S3:", deleteError);
        }
      }
    }

    // Delete the category section from database
    await CategorySection.findByIdAndDelete(id);

    res.status(200).json({ 
      success: true, 
      message: "Category section deleted successfully" 
    });
  } catch (err) {
    console.error("Error deleting category section:", err);
    res.status(500).json({ 
      success: false, 
      message: "Failed to delete category section", 
      error: err.message 
    });
  }
};