import { NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import Feedback from '@/models/Feedback';
import { requireAdmin, AuthenticatedRequest } from '@/middleware/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  await connectDB();

  if (req.method === 'GET') {
    try {
      const { status } = req.query;

      const query: any = {};
      if (status && status !== 'all') {
        query.status = status;
      }

      const feedbacks = await Feedback.find(query).sort({ createdAt: -1 });

      return res.status(200).json({ success: true, data: feedbacks });
    } catch (error: any) {
      console.error('Fetch feedback error:', error);
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }
  }

  res.setHeader('Allow', ['GET']);
  return res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
}

export default requireAdmin(handler);
