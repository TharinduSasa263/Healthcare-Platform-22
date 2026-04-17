import React, { useEffect, useState } from "react";
import VideoConsultation from "./VideoConsultation";

const Telemedicine = () => {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);

  const loggedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isPatient = loggedUser?.role === "Patient";
  const isDoctor = loggedUser?.role === "Doctor";

  const [formData, setFormData] = useState({
    patientId: loggedUser?._id || loggedUser?.id || "",
    patientName: loggedUser?.fullName || "", // New field
    doctorId: "",
    date: "",
    time: "",
  });

  const API_BASE = "http://localhost:5003/api/telemedicine";

  const getDoctor = (id) => doctors.find((d) => d._id === id);
  const getPatient = (id) => patients.find((p) => p._id === id);

  const fetchSessions = async () => {
    try {
      const res = await fetch(`${API_BASE}/sessions`);
      const data = await res.json();
      setSessions(data.sessions || []);
    } catch (err) {
      console.error("Error fetching sessions:", err);
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await fetch(`${API_BASE}/doctors`);
      const data = await res.json();
      setDoctors(data);
    } catch (err) {
      console.error("Error fetching doctors:", err);
    }
  };

  const fetchPatients = async () => {
    try {
      const res = await fetch(`${API_BASE}/patients`);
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

  // Filter sessions based on role
  const userSessions = sessions
    .filter((s) => {
      const userId = loggedUser?._id || loggedUser?.id;
      return isPatient ? s.patientId === userId : s.doctorId === userId;
    })
    .sort((a, b) => new Date(a.date + " " + a.time) - new Date(b.date + " " + b.time));

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create session");
      alert("Session requested successfully");
      fetchSessions();
      setFormData({ ...formData, doctorId: "", date: "", time: "" });
    } catch (err) {
      alert(err.message);
    }
  };

  const updateSessionStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE}/sessions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchSessions();
      }
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  // Glass UI Button Component
  const GlassButton = ({ onClick, color, children }) => (
    <button
      onClick={onClick}
      className={`px-4 py-1 rounded-lg backdrop-blur-md bg-opacity-20 border border-white/30 shadow-lg transition-all active:scale-95 ${
        color === "green" 
          ? "bg-green-500 text-green-700 hover:bg-green-400" 
          : "bg-red-500 text-red-700 hover:bg-red-400"
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-semibold text-[#0f2d52]">
          Telemedicine Dashboard ({loggedUser.role})
        </h1>
      </div>

      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8">
        
        {/* --- PATIENT VIEW: BOOKING FORM --- */}
        {isPatient && (
          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-xl font-semibold text-[#0f2d52] mb-4">Book Appointment</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-gray-500 ml-1">Patient Name</label>
                <input
                  type="text"
                  name="patientName"
                  value={formData.patientName}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 p-2 rounded-lg bg-gray-50"
                />
              </div>
              <select
                name="doctorId"
                value={formData.doctorId}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 p-2 rounded-lg"
              >
                <option value="">Select Doctor</option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.fullName} ({doc.specialization})
                  </option>
                ))}
              </select>
              <input type="date" name="date" value={formData.date} onChange={handleChange} required className="w-full border border-gray-300 p-2 rounded-lg" />
              <input type="time" name="time" value={formData.time} onChange={handleChange} required className="w-full border border-gray-300 p-2 rounded-lg" />
              <button type="submit" className="w-full bg-[#0f2d52] text-white py-2 rounded-lg hover:bg-[#185fa5]">
                Request Session
              </button>
            </form>
          </div>
        )}

        {/* --- DOCTOR VIEW: APPROVE SESSIONS --- */}
        {isDoctor && (
          <div className="bg-white p-6 rounded-xl shadow h-[450px] flex flex-col">
            <h2 className="text-xl font-semibold text-[#0f2d52] mb-4 text-orange-600">Pending Requests</h2>
            <div className="space-y-3 overflow-y-auto flex-1">
              {userSessions.filter(s => s.status === 'pending').map((s) => (
                <div key={s._id} className="border p-4 rounded-lg flex justify-between items-center bg-orange-50/50">
                  <div>
                    <p className="font-medium">{s.patientName || getPatient(s.patientId)?.fullName || "Unknown Patient"}</p>
                    <p className="text-xs text-gray-500">{s.date} at {s.time}</p>
                  </div>
                  <div className="flex gap-2">
                    <GlassButton color="green" onClick={() => updateSessionStatus(s._id, "approved")}>Approve</GlassButton>
                    <GlassButton color="red" onClick={() => updateSessionStatus(s._id, "declined")}>Decline</GlassButton>
                  </div>
                </div>
              ))}
              {userSessions.filter(s => s.status === 'pending').length === 0 && <p className="text-gray-400 text-center">No pending requests</p>}
            </div>
          </div>
        )}

        {/* --- COMMON: UPCOMING / SCHEDULED SESSIONS --- */}
        <div className="bg-white p-6 rounded-xl shadow h-[450px] flex flex-col">
          <h2 className="text-xl font-semibold text-[#0f2d52] mb-4">
            {isDoctor ? "Your Schedule" : "My Appointments"}
          </h2>
          <div className="space-y-3 overflow-y-auto flex-1 pr-2">
            {userSessions.filter(s => s.status !== 'pending' || isPatient).map((s) => (
              <div
                key={s._id}
                onClick={() => setSelectedSession(s)}
                className={`border p-4 rounded-lg flex justify-between items-center cursor-pointer transition hover:shadow-md ${selectedSession?._id === s._id ? 'border-blue-500 bg-blue-50' : ''}`}
              >
                <div>
                  <p className="font-medium text-gray-800">
                    {isDoctor ? `Patient: ${s.patientName || "User"}` : `Doctor: ${getDoctor(s.doctorId)?.fullName}`}
                  </p>
                  <p className="text-sm text-gray-600">{new Date(s.date).toLocaleDateString()} at {s.time}</p>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full ${s.status === 'approved' ? 'bg-green-100 text-green-600' : s.status === 'declined' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
                  {s.status}
                </span>
              </div>
            ))}
            {userSessions.length === 0 && <p className="text-gray-400">No sessions found</p>}
          </div>
        </div>
      </div>

      {/* --- VIDEO SECTION --- */}
      <div className="max-w-6xl mx-auto mt-10 mb-20">
        <h2 className="text-2xl font-bold text-center mb-4 text-[#0f2d52]">Video Consultation</h2>
        {!selectedSession ? (
          <div className="bg-white p-10 rounded-xl border-2 border-dashed border-gray-300 text-center text-gray-500">
            Select a session from the list to launch the video room
          </div>
        ) : (
          <div className="bg-white p-4 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-4 px-2">
              <p className="font-semibold text-blue-600 text-lg">Room: session-{selectedSession._id}</p>
              <button onClick={() => setSelectedSession(null)} className="text-red-500 text-sm font-bold">Close Room</button>
            </div>
            <VideoConsultation
              roomName={`session-${selectedSession._id}`}
              userName={loggedUser?.fullName || "User"}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Telemedicine;