const express = require("express");
const Activity = require("../models/Activity");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// ➕ Create Activity
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, date, coordinators } = req.body;

    // Only admin / coordinator can create
    if (!["admin", "coordinator"].includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }

    const activity = new Activity({
      title,
      date,
      coordinators
    });

    await activity.save();

    res.json(activity);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// 📋 Get Activities (Role Based)
router.get("/", authMiddleware, async (req, res) => {
  try {
    let activities;

    if (req.user.role === "coordinator") {
      activities = await Activity.find({
        coordinators: req.user.id
      }).populate("coordinators", "name email");
    } else {
      activities = await Activity.find()
        .populate("coordinators", "name email");
    }

    res.json(activities);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
