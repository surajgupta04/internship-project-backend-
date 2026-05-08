// controllers/bannerController.js
const Banner = require("../models/Bannerapp");
const { uploadToS3, deleteFromS3 } = require("../config/uploadS3");

// CREATE
exports.createBanner = async (req, res) => {
  try {
    const { title, subtitle } = req.body;

    if (!req.files?.image) {
      return res.status(400).json({ error: "Banner image is required" });
    }

    const imageUrl = await uploadToS3(req.files.image[0]);

    const newBanner = new Banner({ title, subtitle, imageUrl });
    const saved = await newBanner.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// READ ALL
exports.getBanners = async (req, res) => {
  try {
    const banners = await Banner.find();
    res.status(200).json(banners);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE
exports.updateBanner = async (req, res) => {
  try {
    const { title, subtitle } = req.body;
    const updates = { title, subtitle };

    const existing = await Banner.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: "Banner not found" });

    if (req.files?.image) {
      await deleteFromS3(existing.imageUrl.split("/").slice(-2).join("/"));
      updates.imageUrl = await uploadToS3(req.files.image[0]);
    }

    const updated = await Banner.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE
exports.deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) return res.status(404).json({ error: "Banner not found" });

    await deleteFromS3(banner.imageUrl.split("/").slice(-2).join("/"));
    await Banner.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
