// path: /src/pages/api/admin/create.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import connectDB from '@/lib/mongo';
import Admin from '@/models/Admin';

/**
 * POST /api/admin/create
 * Create first admin account (for setup only)
 * In production, disable this endpoint after creating admin
 */

const CreateAdminSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().regex(/^[+]?[0-9]{10,15}$/, 'Invalid phone number'),
  setupKey: z.string(), // Secret key to prevent unauthorized admin creation
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();

    const body = CreateAdminSchema.parse(req.body);

    // Verify setup key
    const SETUP_KEY = process.env.ADMIN_SETUP_KEY || 'setup_gharcha_swad_123';
    if (body.setupKey !== SETUP_KEY) {
      return res.status(403).json({ error: 'Invalid setup key' });
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username: body.username });

    if (existingAdmin) {
      return res.status(400).json({ error: 'Admin already exists' });
    }

    // Create admin
    const admin = await Admin.create({
      username: body.username,
      password: body.password, // Will be hashed by pre-save hook
      phone: body.phone,
      role: 'admin',
    });

    return res.status(201).json({
      success: true,
      message: 'Admin created successfully',
      admin: {
        id: admin._id,
        username: admin.username,
        role: admin.role,
      },
    });
  } catch (error: any) {
    console.error('Create admin error:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }

    return res.status(500).json({ error: 'Failed to create admin' });
  }
}
