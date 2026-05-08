const TopLevel = require("../models/TopLevelModel");
const Category = require("../models/CategoryModel");
const Subcategory = require("../models/SubcategoryModel");

// Create Top Level
exports.createTopLevel = async (req, res) => {
  const { name, slug } = req.body;
  const top = await TopLevel.create({ name, slug });
  res.status(201).json(top);
};

// Create Category
exports.createCategory = async (req, res) => {
  const { topLevelId, name, slug } = req.body;
  const category = await Category.create({ topLevelId, name, slug });
  res.status(201).json(category);
};

// Create Subcategory
exports.createSubcategory = async (req, res) => {
  const { categoryId, name, slug, productCount } = req.body;
  const subcategory = await Subcategory.create({ categoryId, name, slug, productCount });
  res.status(201).json(subcategory);
};

// Get Full Navigation
exports.getFullNavigation = async (req, res) => {
  const topLevels = await TopLevel.find();

  const navigation = await Promise.all(topLevels.map(async (top) => {
    const categories = await Category.find({ topLevelId: top._id });

    const enrichedCategories = await Promise.all(categories.map(async (cat) => {
      const subcategories = await Subcategory.find({ categoryId: cat._id });
      return { ...cat._doc, subcategories };
    }));

    return { ...top._doc, categories: enrichedCategories };
  }));

  res.status(200).json({ navigation });
};
