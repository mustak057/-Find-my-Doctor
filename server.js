require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const twilio = require('twilio');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// --- Database Connection ---
// Ensure you have MONGO_URI in your .env file
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));
}

// --- Mongoose Models ---
const OtpSchema = new mongoose.Schema({
  phone: String,
  code: String,
  createdAt: { type: Date, expires: '5m', default: Date.now } // OTP expires in 5 mins
});
const Otp = mongoose.model('Otp', OtpSchema);

// --- Twilio Setup ---
// Ensure TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_NUMBER in .env
const twilioClient = process.env.TWILIO_ACCOUNT_SID 
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

// --- Routes ---

// 1. Send OTP
app.post('/api/send-otp', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ success: false, message: 'Phone number required' });

  // Generate 4-digit code
  const code = Math.floor(1000 + Math.random() * 9000).toString();

  try {
    // Save/Update OTP in Database
    await Otp.findOneAndUpdate(
      { phone }, 
      { code }, 
      { upsert: true, new: true }
    );

    // Send via Twilio WhatsApp
    if (twilioClient) {
      await twilioClient.messages.create({
        body: `Your Find my Doctor verification code is: ${code}`,
        from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
        to: `whatsapp:${phone}`
      });
      console.log(`OTP sent to ${phone}`);
      res.json({ success: true, message: 'OTP sent via WhatsApp' });
    } else {
      console.log(`[DEV MODE] OTP for ${phone}: ${code}`);
      res.json({ success: true, message: 'OTP generated (Dev Mode check console)' });
    }
  } catch (error) {
    console.error('Send OTP Error:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP', error: error.message });
  }
});

// 2. Verify OTP
app.post('/api/verify-otp', async (req, res) => {
  const { phone, code } = req.body;

  try {
    const record = await Otp.findOne({ phone, code });
    
    if (record) {
      // OTP matched - delete it to prevent reuse
      await Otp.deleteOne({ _id: record._id });
      res.json({ success: true, message: 'OTP Verified' });
    } else {
      res.status(400).json({ success: false, message: 'Invalid or Expired OTP' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Verification failed' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));