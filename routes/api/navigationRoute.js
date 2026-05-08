const express = require("express");
const router = express.Router();
const {
  createTopLevel,
  createCategory,
  createSubcategory,
  getFullNavigation
} = require("../../controllers/navigationController");

router.post("/top-level", createTopLevel);
router.post("/category", createCategory);
router.post("/subcategory", createSubcategory);
router.get("/", getFullNavigation);

router.get("/test", (req, res) => {
  res.send("Navigation route is working ✅");
});

module.exports = router;
