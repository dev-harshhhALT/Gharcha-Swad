import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';
import { z } from 'zod';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // 1. Authenticate User
  const session = requireAuth(req, res);
  if (!session) {
    // Response already sent by requireAuth
    return;
  }

  await connectDB();

  if (req.method === 'GET') {
    return getProfile(req, res, session.userId);
  } else if (req.method === 'PUT') {
    return updateProfile(req, res, session.userId);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

// Helper to get profile
async function getProfile(req: NextApiRequest, res: NextApiResponse, userId: string) {
  const user = await User.findById(userId).select('name phone email savedAddresses');
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.status(200).json({ success: true, data: user });
}

const UpdateProfileSchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  email: z.string().email("Invalid email").optional().or(z.literal('')),
  savedAddresses: z.array(z.object({
    tag: z.string().min(1, "Tag is required"),
    address: z.string().min(5, "Address must be at least 5 characters"),
    isDefault: z.boolean().default(false),
  })).optional(),
});

// Helper to update profile
async function updateProfile(req: NextApiRequest, res: NextApiResponse, userId: string) {
  // Validate input
  const body = UpdateProfileSchema.parse(req.body);

  type ProfileUpdateData = z.infer<typeof UpdateProfileSchema>;
  const updateData: Partial<ProfileUpdateData> = {};
  if (body.name !== undefined) updateData.name = body.name;
  if (body.email !== undefined) updateData.email = body.email;
  if (body.savedAddresses !== undefined) updateData.savedAddresses = body.savedAddresses;

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updateData },
    { new: true, runValidators: true }
  ).select('name phone email savedAddresses');

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.status(200).json({ success: true, data: user, message: 'Profile updated successfully' });
}

import { withErrorHandler } from '@/middleware/errorHandler';

export default withErrorHandler(handler);
