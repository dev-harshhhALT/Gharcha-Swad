// path: /src/pages/api/auth/request-otp.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import speakeasy from 'speakeasy';
import connectDB from '@/lib/mongo';
import User from '@/models/User';
import twilio from 'twilio';
import { withRateLimit, otpRateLimit } from '@/middleware/rateLimit';
import { withSanitization } from '@/middleware/sanitize';

/**
 * POST /api/auth/request-otp
 * Request OTP for user authentication
 * Sends real SMS via Twilio in production
 * Falls back to console log in dev if Twilio creds not set
 */

const RequestOTPSchema = z.object({
  phone: z.string().regex(/^[+]?[0-9]{10,15}$/, 'Invalid phone number'),
  method: z.enum(['sms', 'whatsapp']).default('sms'),
});

// Initialize Twilio client (lazy — only if creds exist)
function getTwilioClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    return null;
  }

  return twilio(accountSid, authToken);
}

async function sendOTPviaTwilio(phone: string, otp: string, method: string): Promise<boolean> {
  const client = getTwilioClient();
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!client || !fromNumber) {
    console.warn('⚠️ Twilio not configured — falling back to console log');
    return false;
  }

  try {
    const message = `🍛 Gharcha Swad - Your OTP is: ${otp}\nValid for 5 minutes. Do not share.`;

    if (method === 'whatsapp') {
      await client.messages.create({
        body: message,
        from: `whatsapp:${fromNumber}`,
        to: `whatsapp:${phone}`,
      });
    } else {
      await client.messages.create({
        body: message,
        from: fromNumber,
        to: phone,
      });
    }

    console.log(`✅ OTP sent via Twilio ${method} to ${phone}`);
    return true;
  } catch (error: any) {
    console.error(`❌ Twilio send failed:`, error.message);
    return false;
  }
}

async function otpHandler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();

    const body = RequestOTPSchema.parse(req.body);

    // Generate OTP using Speakeasy
    const secret = speakeasy.generateSecret({ length: 20 });
    const otp = speakeasy.totp({
      secret: secret.base32,
      encoding: 'base32',
      digits: 6,
    });

    // Find or create user
    let user = await User.findOne({ phone: body.phone }).select('+otp +otpExpiry');

    if (!user) {
      user = new User({
        phone: body.phone,
        verified: false,
      });
    }

    // Set OTP and expiry (5 minutes)
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    await user.save();

    // Try sending via Twilio
    const sent = await sendOTPviaTwilio(body.phone, otp, body.method);

    if (!sent) {
      // Fallback: log to console (dev mode)
      console.log(`📱 OTP for ${body.phone}: ${otp} (${body.method}) [DEV MODE]`);
    }

    return res.status(200).json({
      success: true,
      message: sent
        ? `OTP sent via ${body.method}`
        : `OTP generated (check server console)`,
    });
  } catch (error: any) {
    console.error('❌ Request OTP error:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }

    return res.status(500).json({ error: 'Failed to request OTP' });
  }
}

// Wrap with rate limiting (3/2min) and input sanitization
export default withSanitization(withRateLimit(otpRateLimit)(otpHandler));
