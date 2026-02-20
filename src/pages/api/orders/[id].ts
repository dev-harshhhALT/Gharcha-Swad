// path: /src/pages/api/orders/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import Order from '@/models/Order';

/**
 * GET /api/orders/[id] - Get order by ID
 */

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  await connectDB();

  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid order ID' });
  }

  const order = await Order.findById(id).lean();

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  return res.status(200).json({
    success: true,
    data: order,
  });
}

import { withErrorHandler } from '@/middleware/errorHandler';

export default withErrorHandler(handler);
