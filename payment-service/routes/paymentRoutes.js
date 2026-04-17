import express from 'express';
import { createPayment } from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// protect is the "gatekeeper" before reaching createPayment
router.post('/checkout', protect, createPayment);

export default router;