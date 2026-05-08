const express = require("express");
const router = express.Router();
const Inquiry = require("../../models/Inquiry.model");



// POST
router.post("/", async (req, res, next) => {
  try {
    const inquiry = new Inquiry(req.body);
    const saved = await inquiry.save();
    res.status(201).json({ message: "Inquiry saved", data: saved });
  } catch (error) {
    next(error); 
  }
});

// GET
router.get("/", async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    res.json(inquiries);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
