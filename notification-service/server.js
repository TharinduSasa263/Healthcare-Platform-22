const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // Use STARTTLS (not SSL). Required for Gmail App Passwords on port 587.
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        rejectUnauthorized: false // Allows self-signed certs in dev/corp environments
    }
});

app.post('/api/notifications/send-email', (req, res) => {
    const { to, subject, message } = req.body;

    const mailOptions = {
        from: `"${process.env.SITE_NAME} Support" <${process.env.EMAIL_USER}>`,
        to: to,
        subject: `[${process.env.SITE_NAME}] ${subject}`,
        text: message
    };

    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.log(error);
            return res.status(500).json({ success: false, error: error.message });
        }
        res.status(200).json({ success: true, message: 'Email sent successfully!' });
    });
});

const PORT = process.env.PORT || 5008;
app.listen(PORT, () => console.log(`HealthCare Notification Service running on port ${PORT}`));