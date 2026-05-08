const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    body: {
      type: String,
      required: true,
    },
    deeplink: {
      type: String,
      default: null,
    },
    username: {
      type: String,
      required: true, // used for both auth and storage
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
