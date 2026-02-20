// path: /src/pages/api/auth/verify-otp.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import connectDB from '@/lib/mongo';
import User from '@/models/User';
import { createSession } from '@/lib/auth';
import { withRateLimit, otpRateLimit } from '@/middleware/rateLimit';
import { withSanitization } from '@/middleware/sanitize';

/**
 * POST /api/auth/verify-otp
 * Verify OTP and issue JWT tokens via httpOnly cookies
 */

const VerifyOTPSchema = z.object({
  phone: z.string().regex(/^[+]?[0-9]{10,15}$/, 'Invalid phone number'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

async function verifyOtpHandler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();

    const body = VerifyOTPSchema.parse(req.body);

    // Find user with OTP
    const user = await User.findOne({ phone: body.phone }).select('+otp +otpExpiry');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({ error: 'No OTP requested' });
    }

    // Check OTP expiry
    if (new Date() > user.otpExpiry) {
      return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
    }

    // Verify OTP
    if (user.otp !== body.otp) {
      return res.status(401).json({ error: 'Invalid OTP' });
    }

    // Mark user as verified
    user.verified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;

    await user.save();

    // Create session with httpOnly cookies
    const tokens = createSession(res, {
      userId: user._id.toString(),
      role: 'user',
      phone: user.phone,
    });

    console.log(` User ${user.phone} authenticated via OTP`);

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      // Return token for localStorage backward compatibility
      token: tokens.accessToken,
      user: {
        id: user._id,
        phone: user.phone,
        name: user.name,
        verified: user.verified,
      },
    });
  } catch (error: any) {
    console.error(' Verify OTP error:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }

    return res.status(500).json({ error: 'Failed to verify OTP' });
  }
}

// Wrap with rate limiting (3/2min) and input sanitization
export default withSanitization(withRateLimit(otpRateLimit)(verifyOtpHandler));
