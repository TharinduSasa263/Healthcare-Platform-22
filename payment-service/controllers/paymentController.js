import Stripe from 'stripe';
import dotenv from 'dotenv';

// Load env at the very top of the file
dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createPayment = async (req, res) => {
    try {
        const { appointmentId, amount, patientEmail, patientName } = req.body;

        // Safety Check: Get patientId from Token OR Body
        const patientId = req.user?.id || req.body.patientId || "GUEST";

        if (!process.env.STRIPE_SECRET_KEY) {
            throw new Error("Stripe Secret Key is missing from .env file");
        }

        // 1. Create a Stripe Checkout Session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: 'usd',
                    product_data: { 
                        name: `Appointment: ${appointmentId}`,
                        description: `Patient: ${patientName}`
                    },
                    unit_amount: Math.round(amount * 100), // Convert to cents
                },
                quantity: 1,
            }],
            mode: 'payment',
            success_url: `http://localhost:3000/payment-success?id=${appointmentId}`,
            cancel_url: `http://localhost:3000/payment-cancelled`,
            customer_email: patientEmail,
        });

        res.status(200).json({ 
            message: "Session created", 
            sessionId: session.id, 
            url: session.url 
        });

    } catch (error) {
        console.error("💥 PAYMENT FAIL:", error.message);
        res.status(500).json({ 
            message: 'Payment Error', 
            error: error.message // This will no longer be empty
        });
    }
};