import express from 'express';
import { approveDoctor } from '../controllers/adminController.js';

const router = express.Router();

// PUT Request to approve a specific doctor
// Notice the ":id" - this is a dynamic variable in the URL!
router.put('/approve-doctor/:id', approveDoctor);

export default router;