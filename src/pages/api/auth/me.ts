import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth } from '@/lib/auth';
import User from '@/models/User';
import connectDB from '@/lib/mongo';

/**
 * GET /api/auth/me
 * Returns current user session (validates cookie)
 * Updates lastActive timestamp
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check auth - this handles the sliding window update automatically
  const session = requireAuth(req, res);

  if (!session) {
    // Response already sent by requireAuth
    return;
  }

  try {
    await connectDB();

    // Fetch full user details
    const user = await User.findById(session.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update activity timestamp (throttle?)
    // For now, update on every explicit session check (e.g. page load)
    user.lastActive = new Date();
    await user.save();

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: session.role, // Use role from token or DB? DB is safer
        verified: user.verified,
        cartCount: user.cart?.length || 0,
      }
    });
  } catch (error) {
    console.error('Session fetch error:', error);
    return res.status(500).json({ error: 'Failed to fetch session' });
  }
}
