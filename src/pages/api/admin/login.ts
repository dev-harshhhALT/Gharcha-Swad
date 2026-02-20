// path: /src/pages/api/admin/login.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/mongo';
import Admin from '@/models/Admin';
import { createSession } from '@/lib/auth';
import { withRateLimit, loginRateLimit } from '@/middleware/rateLimit';
import { withSanitization } from '@/middleware/sanitize';

/**
 * POST /api/admin/login
 * Admin authentication - supports both dev (env) and prod (MongoDB) modes
 * Rate limited: 5 attempts per minute per IP
 * 
 * DEV MODE: Uses DEFAULT_ADMIN_USERNAME/PASSWORD from .env
 * PROD MODE: Uses admin account from MongoDB (created via /api/admin/seed)
 */

const LoginSchema = z.object({
  username: z.string().min(1, 'Username is required').max(50),
  password: z.string().min(1, 'Password is required').max(100),
});

async function loginHandler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = LoginSchema.parse(req.body);
    const isDev = process.env.NODE_ENV === 'development';

    // Try MongoDB first (production mode)
    if (!isDev) {
      await connectDB();

      const admin = await Admin.findOne({ username: body.username }).select('+password');

      if (admin) {
        const isValidPassword = await admin.comparePassword(body.password);

        if (!isValidPassword) {
          return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Create session
        const tokens = createSession(res, {
          userId: admin._id.toString(),
          role: admin.role,
          username: admin.username,
          phone: admin.phone,
        });

        console.log(` Admin ${admin.username} logged in (MongoDB)`);

        return res.status(200).json({
          success: true,
          message: 'Login successful',
          token: tokens.accessToken,
          user: {
            id: admin._id,
            username: admin.username,
            role: admin.role,
          },
        });
      }
    }

    // Fallback to env credentials (development mode or no MongoDB admin)
    const adminUsername = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123';
    const adminPhone = process.env.DEFAULT_ADMIN_PHONE || '+919999999999';

    // Verify username
    if (body.username !== adminUsername) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password (support both plain and hashed)
    let isPasswordValid = false;

    if (adminPassword.startsWith('$2a$') || adminPassword.startsWith('$2b$')) {
      isPasswordValid = await bcrypt.compare(body.password, adminPassword);
    } else {
      isPasswordValid = body.password === adminPassword;
    }

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Create session
    const tokens = createSession(res, {
      userId: 'admin-dev',
      role: 'admin',
      username: adminUsername,
      phone: adminPhone,
    });

    console.log(` Admin ${adminUsername} logged in (ENV - ${isDev ? 'DEV' : 'FALLBACK'})`);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token: tokens.accessToken,
      user: {
        id: 'admin-dev',
        username: adminUsername,
        role: 'admin',
      },
    });
  } catch (error: any) {
    console.error('Admin login error:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }

    return res.status(500).json({ error: 'Login failed', details: error.message });
  }
}

// Wrap with rate limiting (5/min) and input sanitization
export default withSanitization(withRateLimit(loginRateLimit)(loginHandler));
