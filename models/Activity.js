const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
  title: String,
  date: Date,

  coordinators: [
    { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  ],

  volunteers: [
    { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  ]
});

module.exports = mongoose.model("Activity", activitySchema);
