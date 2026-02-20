import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import Order from '@/models/Order';
import { requireAuth } from '@/lib/auth';
import { withRateLimit, menuPublicRateLimit } from '@/middleware/rateLimit';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = requireAuth(req, res);

    if (!session) {
      // response sent by requireAuth
      return;
    }

    await connectDB();

    const orders = await Order.find({ user: session.userId })
      .sort({ createdAt: -1 })
      .limit(50) // Limit history to last 50 orders
      .lean();

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error('Fetch user orders error:', error);
    return res.status(500).json({ error: 'Failed to fetch orders' });
  }
}

export default withRateLimit(menuPublicRateLimit)(handler);
