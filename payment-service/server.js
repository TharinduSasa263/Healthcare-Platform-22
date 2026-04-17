import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import paymentRoutes from './routes/paymentRoutes.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// Mount the routes
app.use('/api/payments', paymentRoutes);

const PORT = process.env.PORT || 5009;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("✅ Payment Database Connected");
        app.listen(PORT, () => console.log(`💳 Payment Service running on port ${PORT}`));
    })
    .catch(err => console.error("❌ DB Connection Error:", err));