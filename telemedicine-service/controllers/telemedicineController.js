const Session = require("../models/Sessions");
const axios = require("axios");

//Create a new telemedicine session (appointment)
exports.createSession = async (req, res) => {
  try {
    const {
      patientId,
      doctorId,
      date,
      meetingLink,
      status,
    } = req.body;

    // Basic validation
    if (!patientId || !doctorId || !date) {
      return res.status(400).json({
        message: "patientId, doctorId, and date are required",
      });
    }

    const newSession = new Session({
      patientId,
      doctorId,
      date,
      meetingLink,
      status, // optional (defaults to 'pending')
    });

    const savedSession = await newSession.save();

    res.status(201).json(savedSession);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//Get all sessions (appointments)
exports.getSessions = async (req, res) => {
  try {
    const sessions = await Session.find();
    res.status(200).json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


//Get sessions by patient ID
exports.getSessionsByPatientId = async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!patientId) {
      return res.status(400).json({
        message: "patientId is required",
      });
    }

    const sessions = await Session.find({ patientId })
      .sort({ date: 1 }); // upcoming first

    res.status(200).json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//get doctors
exports.getDoctors = async (req, res) => {
  try {
    const response = await axios.get(
      "http://localhost:5002/api/admin/all-doctors"
    );

    res.status(200).json(response.data);
  } catch (err) {
    console.error("Doctor service error:", err.message);
    res.status(500).json({ message: "Failed to fetch doctors" });
  }
};
