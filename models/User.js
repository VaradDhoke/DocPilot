const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  role: {
    type: String,
    enum: ["admin", "coordinator", "volunteer"],
    default: "volunteer"
  },

  // Volunteer details
  branch: String,
  year: String,
  division: String,
  rollNo: String
});

module.exports = mongoose.model("User", userSchema);
