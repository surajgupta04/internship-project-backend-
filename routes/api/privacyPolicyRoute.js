const express = require("express");
const router = express.Router();
const {
  getPrivacyPolicy,
  createPrivacyPolicy,
  updatePrivacyPolicy,
} = require("../../controllers/privacyPolicyController");
const { adminLoginCheck } = require("../../middleware/adminLogincheck");

router.get("/", getPrivacyPolicy);
router.post("/", adminLoginCheck, createPrivacyPolicy);
router.put("/", adminLoginCheck, updatePrivacyPolicy);

module.exports = router;
