const express = require("express");
const router = express.Router();
const { upload } = require("../../config/uploadS3");
const {
  createBlock,
  getBlocks,
  updateBlock,
  deleteBlock
} = require("../../controllers/homepageBlockController");

router.post("/", upload.fields([{ name: "sectionImage", maxCount: 1 }]), createBlock);
router.get("/", getBlocks);
router.put("/:id", upload.fields([{ name: "sectionImage", maxCount: 1 }]), updateBlock);
router.delete("/:id", deleteBlock);

module.exports = router;
