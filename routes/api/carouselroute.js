const express = require("express");
const router = express.Router();
const { upload } = require("../../config/uploadS3");
const carouselController = require("../../controllers/carouseController");

router.post(
  "/",
  upload.fields([
    { name: "desktopImage", maxCount: 1 },
    { name: "mobileImage", maxCount: 1 },
  ]),
  carouselController.createCarouselImage
);

router.get("/", carouselController.getCarouselImages);

router.put(
  "/:id",
  upload.fields([
    { name: "desktopImage", maxCount: 1 },
    { name: "mobileImage", maxCount: 1 },
  ]),
  carouselController.updateCarouselImage
);

router.delete("/:id", carouselController.deleteCarouselImage);

module.exports = router;
