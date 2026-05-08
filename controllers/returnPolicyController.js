const ReturnPolicy = require("../models/returnpolicy");

// GET latest active return policy
const getReturnPolicy = async (req, res) => {
  try {
    const policy = await ReturnPolicy.findOne({ docType: "return-policy", isActive: true }).sort({ updatedAt: -1 });

    if (!policy) {
      return res.status(404).json({ message: "Return policy not found." });
    }

    res.status(200).json(policy);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch return policy." });
  }
};

// POST create new return policy
const createReturnPolicy = async (req, res) => {
  try {
    const { policyTitle, policyVersion, policyContent, updatedBy, isActive } = req.body;

    const newPolicy = new ReturnPolicy({
      docType: "return-policy",
      policyTitle,
      policyVersion,
      policyContent,
      updatedBy,
      isActive,
    });

    await newPolicy.save();
    res.status(201).json(newPolicy);
  } catch (err) {
    res.status(500).json({ error: "Failed to create return policy." });
  }
};

// PUT update return policy by ID
const updateReturnPolicy = async (req, res) => {
  try {
    const { id } = req.params;
    const { policyTitle, policyVersion, policyContent, updatedBy, isActive } = req.body;

    const updated = await ReturnPolicy.findByIdAndUpdate(
      id,
      { policyTitle, policyVersion, policyContent, updatedBy, isActive },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "Return policy not found." });
    }

    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update return policy." });
  }
};

module.exports = {
  getReturnPolicy,
  createReturnPolicy,
  updateReturnPolicy,
};
