const HomepageBlock = require("../models/Homepageblocks");
const { uploadToS3, deleteFromS3 } = require("../config/uploadS3");

// ✅ CREATE block (no tiles here)
exports.createBlock = async (req, res) => {
  try {
    const { sectionTitle, sectionSlug, subtitle, displayOrder } = req.body;

    if (!req.files?.sectionImage) {
      return res.status(400).json({ error: "Section image is required" });
    }

    const sectionImage = await uploadToS3(req.files.sectionImage[0]);

    const existing = await HomepageBlock.findOne({ sectionSlug });
    if (existing) return res.status(409).json({ error: "Slug already exists" });

    const newBlock = new HomepageBlock({
      sectionTitle,
      sectionSlug,
      subtitle,
      sectionImage,
      displayOrder
    });

    const saved = await newBlock.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("Create Block Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ GET blocks with populated tiles (via virtual)
exports.getBlocks = async (req, res) => {
  try {
    const blocks = await HomepageBlock.find({ isVisible: true })
      .sort({ displayOrder: 1 })
      .populate("tiles"); // virtual field

    res.status(200).json(blocks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ UPDATE block (no tile update here)
exports.updateBlock = async (req, res) => {
  try {
    const { sectionTitle, sectionSlug, subtitle, displayOrder } = req.body;
    const updates = { sectionTitle, sectionSlug, subtitle, displayOrder };

    const block = await HomepageBlock.findById(req.params.id);
    if (!block) return res.status(404).json({ error: "Block not found" });

    if (req.files?.sectionImage) {
      await deleteFromS3(block.sectionImage.split("/").slice(-2).join("/"));
      updates.sectionImage = await uploadToS3(req.files.sectionImage[0]);
    }

    const updated = await HomepageBlock.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.status(200).json(updated);
  } catch (err) {
    console.error("Update Block Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ SOFT DELETE block
exports.deleteBlock = async (req, res) => {
  try {
    const block = await HomepageBlock.findById(req.params.id);
    if (!block) return res.status(404).json({ error: "Block not found" });

    block.isVisible = false;
    await block.save();

    res.status(200).json({ message: "Block hidden from homepage" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
