import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import Expense from '@/models/Expense';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await connectDB();

  if (req.method === 'GET') {
    try {
      const { category, startDate, endDate, limit = 50 } = req.query;

      const filter: any = {};

      if (category && category !== 'all') {
        filter.category = category;
      }

      if (startDate || endDate) {
        filter.date = {};
        if (startDate) filter.date.$gte = new Date(startDate as string);
        if (endDate) filter.date.$lte = new Date(endDate as string);
      }

      const expenses = await Expense.find(filter)
        .sort({ date: -1 })
        .limit(Number(limit));

      // Calculate total for the filtered period
      // Note: This aggregation ignores the limit to give accurate totals
      const totalResult = await Expense.aggregate([
        { $match: filter },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      const totalAmount = totalResult.length > 0 ? totalResult[0].total : 0;

      return res.status(200).json({
        success: true,
        data: expenses,
        totalAmount
      });
    } catch (error) {
      console.error('Fetch expenses error:', error);
      return res.status(500).json({ error: 'Failed to fetch expenses' });
    }
  } else if (req.method === 'POST') {
    try {
      // TODO: Add admin auth check here or middleware
      const { title, amount, category, date, notes, paymentMethod } = req.body;

      if (!title || !amount) {
        return res.status(400).json({ error: 'Title and amount are required' });
      }

      const expense = await Expense.create({
        title,
        amount,
        category,
        date: date || new Date(),
        notes,
        paymentMethod
      });

      return res.status(201).json({ success: true, data: expense });
    } catch (error) {
      console.error('Create expense error:', error);
      return res.status(500).json({ error: 'Failed to create expense' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
