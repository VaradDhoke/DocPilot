const express = require("express");
const Attendance = require("../models/Attendance");
const Activity = require("../models/Activity");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// ➕ Add Volunteers to Activity
router.post("/add-volunteers", authMiddleware, async (req, res) => {
  try {
    const { activityId, volunteerIds } = req.body;

    const activity = await Activity.findById(activityId);
    if (!activity) {
      return res.status(404).json({ message: "Activity not found" });
    }

    // Only admin OR assigned coordinator
    if (
      req.user.role !== "admin" &&
      !activity.coordinators.includes(req.user.id)
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    activity.volunteers.push(...volunteerIds);
    await activity.save();

    res.json({ message: "Volunteers added", activity });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ✅ Mark Attendance
router.post("/mark", authMiddleware, async (req, res) => {
  try {
    const { activityId, attendanceData } = req.body;
    // attendanceData = [{ userId, present }]

    const activity = await Activity.findById(activityId);
    if (!activity) {
      return res.status(404).json({ message: "Activity not found" });
    }

    // Only admin OR assigned coordinator
    if (
      req.user.role !== "admin" &&
      !activity.coordinators.includes(req.user.id)
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Overwrite previous attendance
    await Attendance.deleteMany({ activity: activityId });

    const records = attendanceData.map(item => ({
      activity: activityId,
      user: item.userId,
      present: item.present
    }));

    await Attendance.insertMany(records);

    res.json({ message: "Attendance marked successfully" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// 📋 Get Attendance for Activity
router.get("/:activityId", authMiddleware, async (req, res) => {
  try {
    const records = await Attendance.find({
      activity: req.params.activityId
    }).populate("user", "name branch year division rollNo");

    res.json(records);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// 🙋 Logged-in User → Present Activities
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const records = await Attendance.find({
      user: req.user.id,
      present: true
    }).populate("activity");

    res.json(records);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;