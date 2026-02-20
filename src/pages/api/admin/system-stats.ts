import type { NextApiRequest, NextApiResponse } from 'next';
import mongoose from 'mongoose';
import connectDB from '@/lib/mongo';
import User from '@/models/User';
import Order from '@/models/Order';
import { requireAdmin } from '@/middleware/auth';
import { withErrorHandler } from '@/middleware/errorHandler';

/**
 * GET /api/admin/system-stats
 * Returns system health and statistics
 */
async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  await connectDB();

  // MongoDB Connection Status
  const dbState = mongoose.connection.readyState;
  const dbStatusMap: Record<number, string> = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting',
  };
  const dbStatus = dbStatusMap[dbState] || 'Unknown';

  // Active Users (active in last 15 mins)
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
  const activeUsers = await User.countDocuments({ updatedAt: { $gt: fifteenMinutesAgo } });
  const totalUsers = await User.countDocuments();

  // Orders Today
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const ordersToday = await Order.countDocuments({ createdAt: { $gte: startOfDay } });

  // Pending Orders
  const pendingOrders = await Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'preparing'] } });

  // Total Revenue (All non-cancelled orders)
  const revenueResult = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } }
  ]);
  const totalRevenue = revenueResult[0]?.total || 0;

  // Most Ordered Items
  const popularItems = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.menuItem',
        name: { $first: '$items.nameMarathi' }, // Using cached Marathi name
        count: { $sum: '$items.quantity' }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 5 }
  ]);

  // System Info
  const systemInfo = {
    platform: process.platform,
    nodeVersion: process.version,
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
  };

  return res.status(200).json({
    success: true,
    data: {
      dbStatus,
      activeUsers,
      totalUsers,
      ordersToday,
      pendingOrders,
      totalRevenue,
      popularItems,
      serverTime: new Date().toISOString(),
      systemInfo,
    }
  });
}

export default withErrorHandler(requireAdmin(handler));
