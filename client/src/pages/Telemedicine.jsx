import React, { useEffect, useState } from "react";
import VideoConsultation from "./VideoConsultation";

const Telemedicine = () => {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);

  const [doctors, setDoctors] = useState([]);
  const getDoctor = (id) =>
  doctors.find((d) => d._id === id);

  const [patients, setPatients] = useState([]);
  const getPatient = (id) =>
  patients.find((p) => p._id === id);
  
  const loggedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [formData, setFormData] = useState({
    patientId: loggedUser?._id || "",
    doctorId: "",
    date: "",
    time: "",
  });

  const API_BASE = "http://localhost:5003/api/telemedicine";

  // Fetch sessions
  const fetchSessions = async () => {
    try {
      const res = await fetch(`${API_BASE}/sessions`);
      const data = await res.json();
      setSessions(data.sessions);
    } catch (err) {
      console.error("Error fetching sessions:", err);
    }
  };

  //fetch doctors
  const fetchDoctors = async () => {
    try {
      const res = await fetch(
        "http://localhost:5003/api/telemedicine/doctors"
      );
      const data = await res.json();
      setDoctors(data);
    } catch (err) {
      console.error("Error fetching doctors:", err);
    }
  };

  //fetch patients
  const fetchPatients = async () => {
    try {
      const res = await fetch(
        "http://localhost:5003/api/telemedicine/patients"
      );
      const data = await res.json();
      setPatients(data);
    } catch (err) {
      console.error("Error fetching patients:", err);
    }
  };

  useEffect(() => {
    fetchSessions();
    fetchDoctors();
    fetchPatients();
  }, []);

  const userSessions = sessions.filter(
    (s) => s.patientId === (loggedUser?._id || loggedUser?.id)
  );

  // Handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Create session
  const handleSubmit = async (e) => {
    e.preventDefault();

    const patientId = loggedUser?.id;

    if (!patientId) {
      alert("User not logged in");
      return;
    }

    const payload = {
      patientId,
      doctorId: formData.doctorId,
      date: formData.date,
      time: formData.time,
    };

    console.log("Sending payload:", payload);

    try {
      const res = await fetch(`${API_BASE}/sessions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create session");
      }

      alert("Session created successfully");

      fetchSessions(); // refresh list

      setFormData({
        patientId: "",
        doctorId: "",
        date: "",
        time: "",
      });

    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <nav className="bg-[#0f2d52] text-white px-6 py-4 flex justify-between items-center shadow-md">
        
        {/* Left side - App name */}
        <div className="text-lg font-semibold">
          Telemedicine System
        </div>

        {/* Right side - User Profile */}
        <div className="flex items-center gap-3">
          <div className="text-right leading-tight">
            <p className="text-sm font-medium">
              {loggedUser?.fullName || "Guest User"}
            </p>
            <p className="text-xs text-gray-300 capitalize">
              {loggedUser?.role || "Unknown Role"}
            </p>
          </div>

          {/* Avatar circle */}
          <div className="w-10 h-10 rounded-full bg-white text-[#0f2d52] flex items-center justify-center font-bold uppercase">
            {loggedUser?.fullName?.charAt(0) || "G"}
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="text-center mb-10 mt-6">
        <h1 className="text-3xl font-semibold text-[#0f2d52]">
          Telemedicine Dashboard
        </h1>
        <p className="text-gray-500 mt-2">
          Manage your online consultations
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">

        {/* Create Session Form */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-semibold text-[#0f2d52] mb-4">
            Book Appointment
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            <select
              name="doctorId"
              value={formData.doctorId}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 p-2 rounded-lg"
            >
              <option value="">Select Doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.fullName} ({doctor.specialization})
                </option>
              ))}
            </select>

            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 p-2 rounded-lg"
            />

            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 p-2 rounded-lg"
            />

            <button
              type="submit"
              className="w-full bg-[#0f2d52] text-white py-2 rounded-lg hover:bg-[#185fa5]"
            >
              Create Session
            </button>
          </form>
        </div>

        {/* Sessions List */}
        <div className="bg-white p-6 rounded-xl shadow h-[400px] flex flex-col">
          <h2 className="text-xl font-semibold text-[#0f2d52] mb-4">
            Scheduled Sessions
          </h2>

          {userSessions.length === 0 ? (
            <p className="text-gray-400">No sessions found</p>
          ) : (
            <div className="space-y-3 overflow-y-auto flex-1 pr-2">
              {userSessions.map((s) => {
                const doctor = getDoctor(s.doctorId);
                const patient = getPatient(s.patientId);

                return (
                  <div
                    key={s._id}
                    onClick={() => setSelectedSession(s)}
                    className="border p-4 rounded-lg flex justify-between items-center cursor-pointer hover:bg-gray-50 transition"
                  >
                    <div>
                      <p className="text-sm text-gray-600">
                        Patient: {patient?.fullName || "You"}
                      </p>

                      <p className="text-sm text-gray-600">
                        Doctor: {doctor?.fullName} ({doctor?.specialization})
                      </p>

                      <p className="text-sm text-gray-600">
                        {new Date(s.date).toLocaleDateString()} at {s.time}
                      </p>
                    </div>

                    <span className="text-xs px-3 py-1 rounded-full bg-green-100 text-green-600">
                      {s.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Video Consultation */}
      <div className="max-w-6xl mx-auto mt-10">
          {!selectedSession && (
            <div className="max-w-6xl mx-auto mt-10 text-center text-gray-500">
              Select a session to start video consultation
            </div>
          )}
          {selectedSession && (
            <VideoConsultation
              roomName={`session-${selectedSession._id}`}
              userName={loggedUser?.fullName || "User"}
            />
          )}
        </div>
    </div>
  );
};

export default Telemedicine;