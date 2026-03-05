import { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import Feedback from '@/models/Feedback';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
  }

  try {
    await connectDB();

    const { type, message, name, contact, appVersion } = req.body;

    if (!message || !type) {
      return res.status(400).json({ success: false, error: 'Type and message are required' });
    }

    const newFeedback = await Feedback.create({
      type,
      message,
      name,
      contact,
      appVersion,
      status: 'new'
    });

    return res.status(201).json({
      success: true,
      data: newFeedback
    });
  } catch (error: any) {
    console.error('Submit feedback error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
}
