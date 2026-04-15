import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";

const UserManagement = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('pending'); // 'pending', 'doctors', 'patients'
  
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [allDoctors, setAllDoctors] = useState([]);
  const [allPatients, setAllPatients] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchPendingDoctors = async () => {
    try {
      const response = await fetch('http://localhost:5002/api/admin/unapproved-doctors');
      const data = await response.json();
      if (!response.ok) throw new Error('Failed to fetch pending doctors');
      setPendingDoctors(data);
    } catch (error) {
      setMessage({ type: 'error', text: `❌ ${error.message}` });
    }
  };

  const fetchAllDoctors = async () => {
    try {
      const response = await fetch('http://localhost:5002/api/admin/all-doctors');
      const data = await response.json();
      if (!response.ok) throw new Error('Failed to fetch all doctors');
      setAllDoctors(data);
    } catch (error) {
      setMessage({ type: 'error', text: `❌ ${error.message}` });
    }
  };

  const fetchAllPatients = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/admin/all-patients');
      const data = await response.json();
      if (!response.ok) throw new Error('Failed to fetch all patients');
      setAllPatients(data);
    } catch (error) {
      setMessage({ type: 'error', text: `❌ ${error.message}` });
    }
  };

  const loadData = async () => {
    setLoading(true);
    await Promise.all([fetchPendingDoctors(), fetchAllDoctors(), fetchAllPatients()]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (id, name) => {
    try {
      const response = await fetch(`http://localhost:5002/api/admin/approve-doctor/${id}`, {
        method: 'PUT',
      });
      if (!response.ok) throw new Error('Failed to approve doctor');

      setMessage({ type: 'success', text: `✅ Dr. ${name} has been approved successfully!` });
      setPendingDoctors(pendingDoctors.filter(doctor => doctor._id !== id));
      loadData(); // refresh all doctors list
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: `❌ ${error.message}` });
    }
  };

  const handleReject = async (id, name) => {
    if (!window.confirm(`Are you sure you want to reject and delete Dr. ${name}?`)) return;
    try {
      const response = await fetch(`http://localhost:5002/api/admin/reject-doctor/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to reject doctor');

      setMessage({ type: 'success', text: `✅ Dr. ${name} registration rejected.` });
      setPendingDoctors(pendingDoctors.filter(doctor => doctor._id !== id));
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: `❌ ${error.message}` });
    }
  };

  const renderTabNavigation = () => (
    <div className="flex space-x-4 border-b border-gray-200 mb-6">
      <button
        onClick={() => setActiveTab('pending')}
        className={`pb-3 px-4 font-medium text-sm transition-colors ${
          activeTab === 'pending' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        Pending Doctors ({pendingDoctors.length})
      </button>
      <button
        onClick={() => setActiveTab('doctors')}
        className={`pb-3 px-4 font-medium text-sm transition-colors ${
          activeTab === 'doctors' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        All Doctors ({allDoctors.length})
      </button>
      <button
        onClick={() => setActiveTab('patients')}
        className={`pb-3 px-4 font-medium text-sm transition-colors ${
          activeTab === 'patients' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        All Patients ({allPatients.length})
      </button>
    </div>
  );

  const renderPendingDoctors = () => {
    if (pendingDoctors.length === 0) {
      return (
        <div className="bg-white rounded-xl shadow-sm p-10 text-center">
          <h3 className="text-xl font-medium text-gray-600">You're all caught up!</h3>
          <p className="text-gray-400 mt-2">There are no doctors waiting for approval right now.</p>
        </div>
      );
    }
    return (
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="p-4 text-sm font-semibold text-gray-600">Doctor Name</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Email</th>
              <th className="p-4 text-sm font-semibold text-gray-600">Specialization</th>
              <th className="p-4 text-sm font-semibold text-gray-600">License No.</th>
              <th className="p-4 text-sm font-semibold text-gray-600 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {pendingDoctors.map((doctor) => (
              <tr key={doctor._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                <td className="p-4 font-medium text-gray-800">{doctor.fullName}</td>
                <td className="p-4 text-gray-600">{doctor.email}</td>
                <td className="p-4 text-gray-600">
                  <span className="bg-indigo-50 text-indigo-600 px-2 py-1 rounded text-xs font-medium">
                    {doctor.specialization}
                  </span>
                </td>
                <td className="p-4 text-gray-600 font-mono text-sm">{doctor.medicalLicenseNumber}</td>
                <td className="p-4 text-right space-x-2">
                  <button
                    onClick={() => handleApprove(doctor._id, doctor.fullName)}
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold transition shadow-sm"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(doctor._id, doctor.fullName)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold transition shadow-sm"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };
  const renderAllDoctors = () => (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="p-4 text-sm font-semibold text-gray-600">Doctor Name</th>
            <th className="p-4 text-sm font-semibold text-gray-600">Email</th>
            <th className="p-4 text-sm font-semibold text-gray-600">Specialization</th>
            <th className="p-4 text-sm font-semibold text-gray-600">Status</th>
          </tr>
        </thead>
        <tbody>
          {allDoctors.map((doctor) => (
            <tr key={doctor._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
              <td className="p-4 font-medium text-gray-800">{doctor.fullName}</td>
              <td className="p-4 text-gray-600">{doctor.email}</td>
              <td className="p-4 text-gray-600">{doctor.specialization}</td>
              <td className="p-4">
                {doctor.isApproved ? (
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">Approved</span>
                ) : (
                  <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-semibold">Pending</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderAllPatients = () => (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="p-4 text-sm font-semibold text-gray-600">Patient Name</th>
            <th className="p-4 text-sm font-semibold text-gray-600">Email</th>
            <th className="p-4 text-sm font-semibold text-gray-600">Date of Birth</th>
            <th className="p-4 text-sm font-semibold text-gray-600">Gender</th>
            <th className="p-4 text-sm font-semibold text-gray-600">Blood Group</th>
          </tr>
        </thead>
        <tbody>
          {allPatients.map((patient) => (
            <tr key={patient._id} className="border-b border-gray-100 hover:bg-gray-50 transition">
              <td className="p-4 font-medium text-gray-800">{patient.fullName}</td>
              <td className="p-4 text-gray-600">{patient.email}</td>
              <td className="p-4 text-gray-600">{patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : '—'}</td>
              <td className="p-4 text-gray-600 capitalize">{patient.gender}</td>
              <td className="p-4">
                <span className="bg-red-50 text-red-600 px-2 py-1 rounded text-xs font-semibold">{patient.bloodGroup || '—'}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
          <button
            type="button"
            onClick={() => navigate("/telemedicine")}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            Go to Telemedicine
          </button>
        </div>

        {renderTabNavigation()}

        {message.text && (
          <div className={`p-4 mb-6 rounded-lg font-medium shadow-sm ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {message.text}
          </div>
        )}

        {loading ? (
          <div className="text-center text-gray-500 py-10">Loading data...</div>
        ) : (
          <div>
            {activeTab === 'pending' && renderPendingDoctors()}
            {activeTab === 'doctors' && renderAllDoctors()}
            {activeTab === 'patients' && renderAllPatients()}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;