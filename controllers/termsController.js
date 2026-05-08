const Terms = require("../models/Terms");

// GET terms
exports.getTerms = async (req, res) => {
  try {
    const doc = await Terms.findOne();
    if (!doc) return res.status(404).json({ error: "Terms not found" });
    res.status(200).json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CREATE or UPDATE terms
exports.upsertTerms = async (req, res) => {
  try {
    const { title, version, content, updatedBy } = req.body;

    const existing = await Terms.findOne();
    if (existing) {
      existing.title = title;
      existing.version = version;
      existing.content = content;
      existing.updatedBy = updatedBy;
      const updated = await existing.save();
      return res.status(200).json(updated);
    }

    const newDoc = new Terms({ title, version, content, updatedBy });
    const saved = await newDoc.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
