const express = require("express");
const router = express.Router();
const termsController = require("../../controllers/termsController");
const { adminLoginCheck } = require("../../middleware/adminLogincheck");

router.get("/", termsController.getTerms);
router.post("/", adminLoginCheck, termsController.upsertTerms);
router.put("/", adminLoginCheck, termsController.upsertTerms);

module.exports = router;
