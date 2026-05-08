const express = require("express");
const router = express.Router();
const {
  getNotifications,
  createNotification,
  updateNotification,
  deleteNotification,
} = require("../../controllers/notificationController");
const { adminLoginCheck } = require("../../middleware/adminLoginCheck");

router.get("/", getNotifications);
router.post("/", adminLoginCheck, createNotification);
router.put("/:id", adminLoginCheck, updateNotification);
router.delete("/:id", adminLoginCheck, deleteNotification);

module.exports = router;
