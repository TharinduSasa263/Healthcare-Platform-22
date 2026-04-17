import Appointment from '../models/Appointment.js';
import axios from 'axios';

// Helper function to call the Notification Service
const sendNotification = async (email, subject, message) => {
  try {
    const baseUrl = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:5008';
    await axios.post(`${baseUrl}/api/notifications/send-email`, {
      to: email,
      subject: subject,
      message: message
    });
    console.log(`📧 Confirmation email sent to ${email}`);
  } catch (error) {
    console.error("❌ Notification Service error:", error.response?.data || error.message);
  }
};

// 1. The Slot Availability Check
// GET /api/appointments/slots?doctorId=123&date=2026-04-20
export const getAvailableSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;

    // all possible slots for a day (can be dynamic based on doctor's working hours)
    const allSlots = [
      "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", 
      "11:00 AM", "11:30 AM", "12:00 PM", "04:00 PM", 
      "04:30 PM", "05:00 PM"
    ];

    
    const bookedAppointments = await Appointment.find({
      doctorId,
      date,
      status: { $ne: 'Declined' } 
    });

    const bookedSlots = bookedAppointments.map(appt => appt.timeSlot);

    // Available Slots = All Slots - Booked Slots
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));

    res.status(200).json({ date, availableSlots });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching slots', error: error.message });
  }
};

// 2. The Booking Flow & Collision Check
// POST /api/appointments/book
export const bookAppointment = async (req, res) => {
  try {
    const { patientId, patientName, patientEmail, doctorId, doctorName, date, timeSlot, consultationFee } = req.body;

    // Collision Check: Check if the slot is already booked
    const existingAppointment = await Appointment.findOne({
      doctorId,
      date,
      timeSlot,
      status: { $ne: 'Declined' }
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'Sorry, this slot is already taken!' });
    }

    // If available, create the appointment
    const newAppointment = await Appointment.create({
      patientId, patientName, patientEmail, doctorId, doctorName, date, timeSlot, consultationFee: consultationFee || 1500
    });

    // Send confirmation email to patient
    await sendNotification(
      patientEmail,
      'Appointment Booking Confirmation',
      `Dear ${patientName},\n\nThank you for booking an appointment with Dr. ${doctorName} on ${date} at ${timeSlot}.\n\nWe will notify you once the doctor approves your appointment.\n\nConsultation Fee: Rs. ${consultationFee || 1500}\n\nBest regards,\nHealthcare Platform Team`
    );

    res.status(201).json({ message: 'Appointment booked successfully', appointment: newAppointment });
  } catch (error) {
    res.status(500).json({ message: 'Error booking appointment', error: error.message });
  }
};

// 3. The Doctor's "To-Do List" 
// GET /api/appointments/doctor/:doctorId
export const getDoctorAppointments = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const appointments = await Appointment.find({ doctorId }).sort({ date: 1, timeSlot: 1 });
    
    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching appointments', error: error.message });
  }
};

// 4. The Status Update Mechanism
// PUT /api/appointments/:id/status
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'Accepted', 'Declined', 'Completed' etc.

    const validStatuses = ['Pending', 'Accepted', 'Declined', 'Paid', 'Completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      { status },
      { returnDocument: 'after' } // Mongoose 8+: replaces deprecated { new: true }
    );

    if (!updatedAppointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.status(200).json({ message: `Appointment ${status}`, appointment: updatedAppointment });
  } catch (error) {
    res.status(500).json({ message: 'Error updating status', error: error.message });
  }
};

// 5. Patient: Get their own appointments
// GET /api/appointments/patient/:patientId
export const getPatientAppointments = async (req, res) => {
  try {
    const { patientId } = req.params;
    const appointments = await Appointment.find({ patientId }).sort({ date: 1, timeSlot: 1 });
    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching patient appointments', error: error.message });
  }
};

// 6. Patient: Update appointment (Reschedule)
// PUT /api/appointments/:id
export const updatePatientAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, timeSlot } = req.body;

    const appointmentToUpdate = await Appointment.findById(id);
    if (!appointmentToUpdate) return res.status(404).json({ message: 'Appointment not found' });

    // Collision check
    const existing = await Appointment.findOne({ 
      doctorId: appointmentToUpdate.doctorId, 
      date, 
      timeSlot, 
      status: { $ne: 'Declined' },
      _id: { $ne: id }
    });

    if (existing) {
      return res.status(400).json({ message: 'Slot already taken by another patient' });
    }

    const updated = await Appointment.findByIdAndUpdate(id, { date, timeSlot, status: 'Pending' }, { returnDocument: 'after' }); // Mongoose 8+
    res.status(200).json({ message: 'Appointment rescheduled successfully', appointment: updated });
  } catch (error) {
    res.status(500).json({ message: 'Error updating appointment', error: error.message });
  }
};

// 7. Patient: Delete appointment (Cancel)
// DELETE /api/appointments/:id
export const deletePatientAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Appointment.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Appointment not found' });

    res.status(200).json({ message: 'Appointment cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error cancelling appointment', error: error.message });
  }
};