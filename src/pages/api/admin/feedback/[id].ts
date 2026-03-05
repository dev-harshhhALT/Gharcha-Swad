import { NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import Feedback from '@/models/Feedback';
import { requireAdmin, AuthenticatedRequest } from '@/middleware/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  await connectDB();

  const { id } = req.query;

  if (req.method === 'PATCH') {
    try {
      const { status } = req.body;

      if (!status || !['new', 'reviewed', 'resolved', 'ignored'].includes(status)) {
        return res.status(400).json({ success: false, error: 'Invalid status' });
      }

      const updatedFeedback = await Feedback.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );

      if (!updatedFeedback) {
        return res.status(404).json({ success: false, error: 'Feedback not found' });
      }

      return res.status(200).json({ success: true, data: updatedFeedback });
    } catch (error: any) {
      console.error('Update feedback error:', error);
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const deletedFeedback = await Feedback.findByIdAndDelete(id);

      if (!deletedFeedback) {
        return res.status(404).json({ success: false, error: 'Feedback not found' });
      }

      return res.status(200).json({ success: true, data: {} });
    } catch (error: any) {
      console.error('Delete feedback error:', error);
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }
  }

  res.setHeader('Allow', ['PATCH', 'DELETE']);
  return res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
}

export default requireAdmin(handler);
