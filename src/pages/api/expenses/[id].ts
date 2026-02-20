import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import Expense from '@/models/Expense';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  await connectDB();

  if (req.method === 'DELETE') {
    try {
      const deleted = await Expense.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Expense not found' });
      }
      return res.status(200).json({ success: true, message: 'Expense deleted' });
    } catch (error) {
      return res.status(500).json({ error: 'Failed to delete expense' });
    }
  } else if (req.method === 'PUT') {
    try {
      const updated = await Expense.findByIdAndUpdate(
        id,
        { ...req.body },
        { new: true, runValidators: true }
      );
      if (!updated) {
        return res.status(404).json({ error: 'Expense not found' });
      }
      return res.status(200).json({ success: true, data: updated });
    } catch (error) {
      return res.status(500).json({ error: 'Failed to update expense' });
    }
  } else {
    res.setHeader('Allow', ['DELETE', 'PUT']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
