import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { setServers } from "node:dns/promises";

setServers(["1.1.1.1", "8.8.8.8"]);

dotenv.config();

const app = express();

// 1. MIDDLEWARE MUST COME FIRST
app.use(express.json());
app.use(cors());

// 2. ROUTES MUST COME SECOND
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

const PORT = process.env.PORT || 5002;
const MONGO_URI = process.env.MONGO_URI;

// Database Connection & Server Start
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ Doctor Service: Connected to MongoDB');
    // 0.0.0.0 prevents localhost Postman bugs
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Doctor Service running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ Doctor Service DB Connection Error:', error.message);
  });