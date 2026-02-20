const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  activity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Activity"
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  present: Boolean
});

module.exports = mongoose.model("Attendance", attendanceSchema);
