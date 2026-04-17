import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  getPatientAppointments, 
  deleteAppointment, 
  updatePatientAppointment,
  getAvailableSlots 
} from '../../api/appointmentService';
import { createPaymentCheckout } from '../../api/paymentService';
import PaymentModal from '../../components/PaymentModal';

const PatientDashboard = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Reschedule state
  const [rescheduleData, setRescheduleData] = useState({ activeId: null, date: '', slots: [], selectedSlot: '', loadingSlots: false });
  
  // Payment Modal state
  const [paymentModal, setPaymentModal] = useState({ isOpen: false, appointment: null });

  // Get user from auth
  const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const patientId = storedUser._id || storedUser.email; // We need a valid ID

  useEffect(() => {
    if (!patientId) {
      navigate('/login');
      return;
    }
    fetchMyAppointments();
  }, [patientId, navigate]);

  const fetchMyAppointments = async () => {
    setLoading(true);
    try {
      const data = await getPatientAppointments(patientId);
      setAppointments(data || []);
    } catch (err) {
      setError('Unable to load your appointments.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = async (id) => {
    if (window.confirm("Are you sure you want to cancel this appointment?")) {
      try {
        await deleteAppointment(id);
        fetchMyAppointments(); // Refresh list
      } catch (err) {
        alert("Failed to cancel appointment.");
      }
    }
  };

  const handleRescheduleClick = (appt) => {
    if (rescheduleData.activeId === appt._id) {
      // Toggle off
      setRescheduleData({ activeId: null, date: '', slots: [], selectedSlot: '', loadingSlots: false });
    } else {
      // Toggle on
      setRescheduleData({ activeId: appt._id, date: appt.date, slots: [], selectedSlot: '', loadingSlots: false, doctorId: appt.doctorId });
    }
  };

  // Fetch slots whenever the reschedule date changes
  useEffect(() => {
    const fetchSlotsForReschedule = async () => {
      if (!rescheduleData.activeId || !rescheduleData.date || !rescheduleData.doctorId) return;
      
      setRescheduleData(prev => ({ ...prev, loadingSlots: true }));
      try {
        const slotData = await getAvailableSlots(rescheduleData.doctorId, rescheduleData.date);
        setRescheduleData(prev => ({ ...prev, slots: slotData.availableSlots || [], selectedSlot: '', loadingSlots: false }));
      } catch (err) {
        setRescheduleData(prev => ({ ...prev, loadingSlots: false, slots: [] }));
      }
    };
    fetchSlotsForReschedule();
  }, [rescheduleData.date, rescheduleData.activeId, rescheduleData.doctorId]);

  const submitReschedule = async () => {
    if (!rescheduleData.selectedSlot) return;
    try {
      await updatePatientAppointment(rescheduleData.activeId, {
        date: rescheduleData.date,
        timeSlot: rescheduleData.selectedSlot
      });
      alert('Appointment rescheduled safely!');
      setRescheduleData({ activeId: null, date: '', slots: [], selectedSlot: '', loadingSlots: false });
      fetchMyAppointments(); // Refresh
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reschedule. Slot might be taken.');
    }
  };

  const handlePayment = (appt) => {
    setPaymentModal({ isOpen: true, appointment: appt });
  };

  const handlePaymentSuccess = () => {
    fetchMyAppointments();
  };

  const isAppointmentToday = (appointmentDate) => {
    const today = new Date().toISOString().split('T')[0];
    return appointmentDate === today;
  };

  const handleVideoCall = (appt) => {
    if (appt.status === 'Paid' || appt.status === 'Completed') {
      // Create a unique room name based on appointment ID and date
      const roomName = `appointment-${appt._id}`;
      navigate('/video-consultation', { 
        state: { 
          roomName, 
          appointment: appt,
          doctorName: appt.doctorName,
          patientName: appt.patientName
        } 
      });
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-30 bg-gradient-to-br from-slate-50 to-blue-50">

      {/* Left content */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Welcome,{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
            {storedUser.fullName || "Patient"}
          </span>
        </h1>

        <p className="text-slate-600 mt-2">
          Manage your appointments and stay on top of your health journey.
        </p>
      </div>

      {/* Button */}
      <button
        onClick={() => navigate("/find-doctor")}
        className="group relative inline-flex items-center justify-center px-5 py-2 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-sm"
      >
        <span className="mr-2 text-lg group-hover:scale-110 transition">+</span>
        Book Appointment
      </button>

    </div>

      {error ? (
        <div className="text-red-500 bg-red-50 p-4 border rounded-lg">{error}</div>
      ) : appointments.length === 0 ? (
        <div className="bg-white p-12 text-center shadow-sm border border-slate-100 rounded-xl">
          <svg className="mx-auto h-16 w-16 text-slate-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="text-lg font-medium text-slate-900">No appointments yet</h3>
          <p className="mt-2 text-slate-500">You don't have any bookings. Go ahead and find a doctor!</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {appointments.map(appt => (
            <div key={appt._id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                
                {/* Info Block */}
                <div className="flex items-center gap-4">
                  <div className="bg-blue-50 p-3 rounded-lg text-center w-20 border border-blue-100">
                    <div className="text-xs font-bold uppercase text-blue-600 mb-1">{new Date(appt.date).toLocaleDateString('en-US', { month: 'short' })}</div>
                    <div className="text-2xl font-black text-slate-800 leading-none">{new Date(appt.date).getDate()}</div>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Dr. {appt.doctorName}</h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      {appt.timeSlot}
                    </div>
                  </div>
                </div>

                {/* Status & Actions Block */}
                <div className="flex flex-col items-end gap-4">
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      appt.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                      appt.status === 'Declined' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {appt.status.toUpperCase()}
                    </span>
                    
                    {/* Patients can only edit/cancel if it's not already completed/declined */}
                    {appt.status !== 'Completed' && appt.status !== 'Declined' && (
                      <div className="flex gap-2">
                         <button onClick={() => handleRescheduleClick(appt)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50 text-slate-700 transition">
                           Reschedule
                         </button>
                         <button onClick={() => handleCancelClick(appt._id)} className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm font-medium hover:bg-red-100 transition">
                           Cancel
                         </button>
                      </div>
                    )}
                  </div>
                  
                  {/* Consultation Fee */}
                  <div className="text-right mb-2">
                    <p className="text-sm text-slate-500">Consultation Fee</p>
                    <p className="text-lg font-bold text-blue-600">Rs. {appt.consultationFee || 1500}</p>
                  </div>

                  {/* Payment & Video Call Buttons */}
                  <div className="flex gap-3 w-full">
                    {/* Payment Button - only show if not already paid or completed */}
                    {appt.status !== 'Completed' && appt.status !== 'Paid' && (
                      <button 
                        onClick={() => handlePayment(appt)}
                        className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition shadow-sm flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Make Payment
                      </button>
                    )}
                    
                    {/* Video Call Button - only enable after payment and on appointment date */}
                    <button 
                      onClick={() => handleVideoCall(appt)}
                      disabled={appt.status !== 'Paid' && appt.status !== 'Completed'}
                      className={`flex-1 px-4 py-2 font-medium rounded-lg transition shadow-sm flex items-center justify-center gap-2 ${
                        appt.status === 'Paid' || appt.status === 'Completed'
                          ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                      title={isAppointmentToday(appt.date) ? 'Join video consultation' : 'Available on appointment date'}
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      {isAppointmentToday(appt.date) ? 'Join Video Call' : 'Video Call'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Reschedule Drawer */}
              {rescheduleData.activeId === appt._id && (
                <div className="mt-6 pt-6 border-t border-slate-100 bg-slate-50 -mx-6 -mb-6 px-6 pb-6 rounded-b-xl">
                  <h4 className="text-sm font-bold text-slate-800 mb-4">Pick a new date and time</h4>
                  <div className="flex flex-col md:flex-row gap-6">
                    <div>
                      <input 
                        type="date" 
                        min={new Date().toISOString().split('T')[0]} // Cannot pick past dates
                        value={rescheduleData.date}
                        onChange={(e) => setRescheduleData({...rescheduleData, date: e.target.value})}
                        className="w-full md:w-56 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex-1">
                      {rescheduleData.loadingSlots ? (
                        <div className="text-slate-500 text-sm py-2">Loading slots...</div>
                      ) : rescheduleData.slots.length > 0 ? (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {rescheduleData.slots.map(s => (
                            <button
                              key={s}
                              onClick={() => setRescheduleData({...rescheduleData, selectedSlot: s})}
                              className={`py-2 text-xs font-medium rounded border transition ${
                                rescheduleData.selectedSlot === s 
                                ? 'bg-blue-600 border-blue-600 text-white' 
                                : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="text-slate-500 text-sm py-2">No available slots on this date.</div>
                      )}
                    </div>
                  </div>
                  <div className="mt-6 flex justify-end">
                    <button 
                      disabled={!rescheduleData.selectedSlot}
                      onClick={submitReschedule}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold rounded-lg transition"
                    >
                      Confirm New Time
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      
      {/* Payment Modal */}
      <PaymentModal 
        appointment={paymentModal.appointment}
        isOpen={paymentModal.isOpen}
        onClose={() => setPaymentModal({ isOpen: false, appointment: null })}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default PatientDashboard;
