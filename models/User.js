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
  branch: {
    type: String,
    enum: ["comps", "ai&ds", "extc", "it", "mech", "chem", "civil", "civil&infra"]
  },
  year: {
    type: String,
    enum: ["SE", "TE"]
  },
  division: {
    type: String,
    enum: ["A", "B", "C", "D"]
  },
  rollNo: String
});

module.exports = mongoose.model("User", userSchema);
