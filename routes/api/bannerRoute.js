// routes/api/bannerRoute.js
const express = require("express");
const router = express.Router();
const { upload } = require("../../config/uploadS3");
const bannerController = require("../../controllers/bannerController");

router.post(
  "/",
  upload.fields([{ name: "image", maxCount: 1 }]),
  bannerController.createBanner
);

router.get("/", bannerController.getBanners);

router.put(
  "/:id",
  upload.fields([{ name: "image", maxCount: 1 }]),
  bannerController.updateBanner
);

router.delete("/:id", bannerController.deleteBanner);

module.exports = router;
