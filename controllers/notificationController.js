const Notification = require("../models/Notification");

// GET all notifications
const getNotifications = async (req, res) => {
  try {
    const notes = await Notification.find().sort({ createdAt: -1 });
    res.status(200).json(notes);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch notifications." });
  }
};

// POST create new notification
const createNotification = async (req, res) => {
  try {
    const { title, body, deeplink, username } = req.body;

    const newNote = new Notification({
      title,
      body,
      deeplink: deeplink || null,
      username,
    });

    await newNote.save();
    res.status(201).json(newNote);
  } catch (err) {
    res.status(500).json({ error: "Failed to create notification." });
  }
};

// PUT update notification by ID
const updateNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, body, deeplink, username } = req.body;

    const updated = await Notification.findByIdAndUpdate(
      id,
      {
        title,
        body,
        deeplink: deeplink || null,
        username,
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "Notification not found." });
    }

    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update notification." });
  }
};

// DELETE notification by ID
const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Notification.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: "Notification not found." });
    }

    res.status(200).json({ message: "Notification deleted successfully." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete notification." });
  }
};

module.exports = {
  getNotifications,
  createNotification,
  updateNotification,
  deleteNotification,
};
