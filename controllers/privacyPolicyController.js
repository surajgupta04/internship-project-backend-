const PrivacyPolicy = require("../models/PrivacyPolicy");

// GET: Fetch latest privacy policy
const getPrivacyPolicy = async (req, res) => {
  try {
    const policy = await PrivacyPolicy.findOne().sort({ updatedAt: -1 });
    res.status(200).json(policy);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch privacy policy." });
  }
};

// POST: Create new privacy policy
const createPrivacyPolicy = async (req, res) => {
  try {
    const { title, version, content, updatedBy } = req.body;
    const newPolicy = new PrivacyPolicy({ title, version, content, updatedBy });
    await newPolicy.save();
    res.status(201).json(newPolicy);
  } catch (err) {
    res.status(500).json({ error: "Failed to create privacy policy." });
  }
};

// PUT: Update existing privacy policy
const updatePrivacyPolicy = async (req, res) => {
  try {
    const { title, version, content, updatedBy } = req.body;
    const existing = await PrivacyPolicy.findOne();
    if (!existing) {
      return res.status(404).json({ error: "Privacy policy not found." });
    }

    existing.title = title;
    existing.version = version;
    existing.content = content;
    existing.updatedBy = updatedBy;
    await existing.save();

    res.status(200).json(existing);
  } catch (err) {
    res.status(500).json({ error: "Failed to update privacy policy." });
  }
};

module.exports = {
  getPrivacyPolicy,
  createPrivacyPolicy,
  updatePrivacyPolicy,
};
