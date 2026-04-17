import express from 'express';
import { 
  getAvailableSlots, 
  bookAppointment, 
  getDoctorAppointments, 
  updateAppointmentStatus,
  getPatientAppointments,
  updatePatientAppointment,
  deletePatientAppointment
} from '../controllers/appointmentController.js';

const router = express.Router();

// Routes
router.get('/slots', getAvailableSlots); // Slot Generation
router.post('/book', bookAppointment); // The Booking Flow
router.get('/doctor/:doctorId', getDoctorAppointments); // Doctor's To-Do List
router.put('/:id/status', updateAppointmentStatus); // Status Tracking (Accept/Decline)

// Patient Routes
router.get('/patient/:patientId', getPatientAppointments);
router.put('/:id', updatePatientAppointment);
router.delete('/:id', deletePatientAppointment);

export default router;