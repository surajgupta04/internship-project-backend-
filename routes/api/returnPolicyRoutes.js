const express = require("express");
const router = express.Router();
const {
  getReturnPolicy,
  createReturnPolicy,
  updateReturnPolicy,
} = require("../../controllers/returnPolicyController");


// GET latest active return policy
router.get("/", getReturnPolicy);

// POST create new return policy
router.post("/", createReturnPolicy);

// PUT update return policy by ID
router.put("/:id", updateReturnPolicy);

module.exports = router;
