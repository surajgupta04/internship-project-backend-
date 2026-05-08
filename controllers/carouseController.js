// controllers/carouselController.js
const CarouselImage = require("../models/CarouselImage");
const { uploadToS3, deleteFromS3 } = require("../config/uploadS3");

// CREATE
exports.createCarouselImage = async (req, res) => {
  try {
    const { alt } = req.body;

    if (!req.files?.desktopImage || !req.files?.mobileImage) {
      return res.status(400).json({ error: "Both desktopImage and mobileImage are required" });
    }

    const desktopImageUrl = await uploadToS3(req.files.desktopImage[0]);
    const mobileImageUrl = await uploadToS3(req.files.mobileImage[0]);

    const newImage = new CarouselImage({
      url: desktopImageUrl,
      mobileUrl: mobileImageUrl,
      alt,
    });

    const saved = await newImage.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// READ ALL
exports.getCarouselImages = async (req, res) => {
  try {
    const images = await CarouselImage.find();
    res.status(200).json(images);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE
exports.updateCarouselImage = async (req, res) => {
  try {
    const { alt } = req.body;
    const updates = { alt };

    const existing = await CarouselImage.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: "Image not found" });

    if (req.files?.desktopImage) {
      await deleteFromS3(existing.url.split("/").slice(-2).join("/")); // deletes old image
      updates.url = await uploadToS3(req.files.desktopImage[0]);
    }

    if (req.files?.mobileImage) {
      await deleteFromS3(existing.mobileUrl.split("/").slice(-2).join("/"));
      updates.mobileUrl = await uploadToS3(req.files.mobileImage[0]);
    }

    const updated = await CarouselImage.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE
exports.deleteCarouselImage = async (req, res) => {
  try {
    const image = await CarouselImage.findById(req.params.id);
    if (!image) return res.status(404).json({ error: "Image not found" });

    await deleteFromS3(image.url.split("/").slice(-2).join("/"));
    await deleteFromS3(image.mobileUrl.split("/").slice(-2).join("/"));

    await CarouselImage.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
