import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import Order from '@/models/Order';
import Expense from '@/models/Expense';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // TODO: Add admin auth middleware
    await connectDB();

    const { startDate, endDate, period = 'daily' } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    const start = new Date(startDate as string);
    const end = new Date(endDate as string);

    // Set end date to end of day
    end.setHours(23, 59, 59, 999);

    // 1. Aggregate Orders (Revenue)
    // Group by YYYY-MM-DD
    const revenueData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          status: { $ne: 'cancelled' } // Exclude cancelled orders
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$totalAmount" },
          count: { $sum: 1 }
        }
      }
    ]);

    // 2. Aggregate Expenses
    // Group by YYYY-MM-DD
    // Note: Expense.date is used, not createdAt, as expenses might be backdated
    const expenseData = await Expense.aggregate([
      {
        $match: {
          date: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          expense: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      }
    ]);

    // 3. Merge Data
    // Create a map for easy lookup
    const dataMap = new Map<string, { date: string, revenue: number, expense: number, profit: number }>();

    // Helper to fill dates
    const currentDate = new Date(start);
    while (currentDate <= end) {
      const dateStr = currentDate.toISOString().split('T')[0];
      dataMap.set(dateStr, { date: dateStr, revenue: 0, expense: 0, profit: 0 });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Fill Revenue
    revenueData.forEach((item: any) => {
      if (dataMap.has(item._id)) {
        const entry = dataMap.get(item._id)!;
        entry.revenue = item.revenue;
        // profit = revenue - expense (expense is 0 for now)
        entry.profit = entry.revenue - entry.expense;
      }
    });

    // Fill Expenses
    expenseData.forEach((item: any) => {
      if (dataMap.has(item._id)) {
        const entry = dataMap.get(item._id)!;
        entry.expense = item.expense;
        entry.profit = entry.revenue - entry.expense;
      }
    });

    // Convert to array and sort
    const result = Array.from(dataMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    // Calculate totals
    const totalRevenue = result.reduce((acc, curr) => acc + curr.revenue, 0);
    const totalExpense = result.reduce((acc, curr) => acc + curr.expense, 0);
    const netProfit = totalRevenue - totalExpense;

    return res.status(200).json({
      success: true,
      data: result,
      totals: {
        revenue: totalRevenue,
        expense: totalExpense,
        profit: netProfit,
        margin: totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : 0
      }
    });

  } catch (error) {
    console.error('Analytics error:', error);
    return res.status(500).json({ error: 'Failed to fetch analytics' });
  }
}
