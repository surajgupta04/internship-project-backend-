const HomepageTile = require("../models/Homepagetile");
const { uploadToS3, deleteFromS3 } = require("../config/uploadS3");

// ✅ CREATE tile with block reference
exports.createTile = async (req, res) => {
  try {
    const {
      label,
      tileSlug,
      promoText,
      seoHeading,
      seoSummary,
      seoKeywords,
      block
    } = req.body;

    if (!block) {
      return res.status(400).json({ error: "Block ID is required" });
    }

    if (!req.files?.tileImage) {
      return res.status(400).json({ error: "Tile image is required" });
    }

    const tileImage = await uploadToS3(req.files.tileImage[0]);

    const newTile = new HomepageTile({
      label,
      tileSlug,
      tileImage,
      promoText,
      seoHeading,
      seoSummary,
      seoKeywords: JSON.parse(seoKeywords),
      block
    });

    const saved = await newTile.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("Create Tile Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ UPDATE tile (allow block change if needed)
exports.updateTile = async (req, res) => {
  try {
    const tile = await HomepageTile.findById(req.params.id);
    if (!tile) return res.status(404).json({ error: "Tile not found" });

    const {
      label,
      tileSlug,
      promoText,
      seoHeading,
      seoSummary,
      seoKeywords,
      block
    } = req.body;

    const updates = {
      label,
      tileSlug,
      promoText,
      seoHeading,
      seoSummary,
    };

    if (seoKeywords) {
      updates.seoKeywords = JSON.parse(seoKeywords);
    }

    if (block) {
      updates.block = block;
    }

    if (req.files?.tileImage) {
      await deleteFromS3(tile.tileImage.split("/").slice(-2).join("/"));
      updates.tileImage = await uploadToS3(req.files.tileImage[0]);
    }

    const updated = await HomepageTile.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.status(200).json(updated);
  } catch (err) {
    console.error("Update Tile Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ DELETE tile
exports.deleteTile = async (req, res) => {
  try {
    const tile = await HomepageTile.findById(req.params.id);
    if (!tile) return res.status(404).json({ error: "Tile not found" });

    await deleteFromS3(tile.tileImage.split("/").slice(-2).join("/"));
    await tile.deleteOne();

    res.status(200).json({ message: "Tile deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ GET all tiles
exports.getTiles = async (req, res) => {
  try {
    const tiles = await HomepageTile.find().sort({ createdAt: -1 });
    res.status(200).json(tiles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
