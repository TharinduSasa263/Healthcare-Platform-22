import React, { useEffect, useState } from "react";
import VideoConsultation from "./VideoConsultation";

const Telemedicine = () => {
  const [sessions, setSessions] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [formData, setFormData] = useState({
    patientId: "",
    doctorId: "",
    date: "",
    time: "",
  });

  const API_BASE = "http://localhost:5003/api/telemedicine";

  // Fetch sessions
  const fetchSessions = async () => {
    try {
      const res = await fetch(`${API_BASE}`);
      const data = await res.json();
      setSessions(data);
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

  useEffect(() => {
    fetchSessions();
    fetchDoctors();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Create session
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_BASE}/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // If using auth:
          // Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Failed to create session");

      setFormData({
        patientId: "",
        doctorId: "",
        date: "",
        time: "",
      });

      fetchSessions();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-6 py-10">

      {/* Header */}
      <div className="text-center mb-10">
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

            <input
              type="text"
              name="patientId"
              placeholder="Patient ID"
              value={formData.patientId}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 p-2 rounded-lg"
            />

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
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-xl font-semibold text-[#0f2d52] mb-4">
            Scheduled Sessions
          </h2>

          {sessions.length === 0 ? (
            <p className="text-gray-400">No sessions found</p>
          ) : (
            <div className="space-y-3">
              {sessions.map((s) => (
                <div
                  key={s._id}
                  className="border p-4 rounded-lg flex justify-between items-center"
                >
                  <div>
                    <p className="text-sm text-gray-600">
                      Patient: {s.patientId}
                    </p>
                    <p className="text-sm text-gray-600">
                      Doctor: {s.doctorId}
                    </p>
                    <p className="text-sm text-gray-600">
                      {s.date} at {s.time}
                    </p>
                  </div>

                  <span className="text-xs px-3 py-1 rounded-full bg-green-100 text-green-600">
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Video Consultation */}
      <div className="max-w-6xl mx-auto mt-10">
          <VideoConsultation
            roomName="session-12345"
            userName="Patient John Doe"
          />
        </div>
    </div>
  );
};

export default Telemedicine;