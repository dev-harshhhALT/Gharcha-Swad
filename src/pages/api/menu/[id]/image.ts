import { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import MenuItemModel from '@/models/MenuItem';
import mongoose from 'mongoose';

export const config = {
  api: {
    responseLimit: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string' || !mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();

    // Only fetch the imageBase64 field to be efficient
    const item = await MenuItemModel.findById(id).select('imageBase64').lean();

    if (!item || !(item as any).imageBase64) {
      return res.status(404).json({ error: 'Image not found' });
    }

    const imageBase64 = (item as any).imageBase64;

    // Extract content type and data
    // Format: "data:image/jpeg;base64,/9j/4AAQSw..."
    const matches = imageBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);

    if (!matches || matches.length !== 3) {
      return res.status(500).json({ error: 'Invalid image data' });
    }

    const contentType = matches[1];
    const buffer = Buffer.from(matches[2], 'base64');

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=43200'); // Cache for 1 day
    res.send(buffer);
  } catch (error) {
    console.error('Image fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch image' });
  }
}
