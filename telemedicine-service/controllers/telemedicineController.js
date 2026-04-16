const Session = require("../models/Sessions");
const axios = require("axios");

//Create a new telemedicine session
exports.createSession = async (req, res) => {
  try {
    const {
      patientId,
      doctorId,
      date,
      time,
      meetingLink,
      status,
    } = req.body;

    //validations
    if (!patientId || !doctorId || !date || !time) {
      return res.status(400).json({
        message: "patientId, doctorId, date, and time are required",
      });
    }

    const newSession = new Session({
      patientId,
      doctorId,
      date,
      time,                          
      meetingLink: meetingLink || "",
      status: status || "pending",
    });

    const savedSession = await newSession.save();

    res.status(201).json(savedSession);
  } catch (err) {
    console.error("Create session error:", err);
    res.status(500).json({ message: err.message });
  }
};

// Get all sessions (appointments)
exports.getSessions = async (req, res) => {
  try {
    const sessions = await Session.find().sort({ date: 1 });

    res.status(200).json({ sessions });
  } catch (err) {
    console.error("Get sessions error:", err);
    res.status(500).json({ message: err.message });
  }
};

// Get sessions by patient ID
exports.getSessionsByPatientId = async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!patientId) {
      return res.status(400).json({
        message: "patientId is required",
      });
    }

    const sessions = await Session.find({ patientId })
      .populate("doctorId", "fullName specialization")
      .sort({ date: 1 });

    //keep response consistent
    res.status(200).json({ sessions });
  } catch (err) {
    console.error("Get sessions by patient error:", err);
    res.status(500).json({ message: err.message });
  }
};

// Get doctors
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

//get patients
exports.getPatients = async (req, res) => {
  try {
    const response = await axios.get(
      "http://localhost:5001/api/admin/all-patients"
    );

    res.status(200).json(response.data);
  } catch (err) {
    console.error("Patient service error:", err.message);
    res.status(500).json({ message: "Failed to fetch patients" });
  }
};