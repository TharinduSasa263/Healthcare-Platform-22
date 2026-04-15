const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  patientId: String,
  doctorId: String,
  date: String,
  time: String,
  status: {
    type: String,
    default: "scheduled",
  },
});

module.exports = mongoose.model("Session", sessionSchema);