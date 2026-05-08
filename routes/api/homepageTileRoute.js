const express = require("express");
const router = express.Router();
const { upload } = require("../../config/uploadS3");
const {
  createTile,
  getTiles,
  updateTile,
  deleteTile
} = require("../../controllers/homepageTileController");

router.post("/", upload.fields([{ name: "tileImage", maxCount: 1 }]), createTile);
router.get("/", getTiles);
router.put("/:id", upload.fields([{ name: "tileImage", maxCount: 1 }]), updateTile);
router.delete("/:id", deleteTile);

module.exports = router;
