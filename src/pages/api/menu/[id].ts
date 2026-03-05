// path: /src/pages/api/menu/[id].ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import connectDB from '@/lib/mongo';
import MenuItemModel from '@/models/MenuItem';
import { requireAdmin } from '@/middleware/auth';
import mongoose from 'mongoose';
import { checkRateLimit, menuPublicRateLimit, menuAdminRateLimit } from '@/middleware/rateLimit';
import { sanitizeObject } from '@/middleware/sanitize';

// Increase body size limit for base64 images
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

/**
 * MENU DETAIL API - MongoDB Only
 * GET    /api/menu/[id] - Get single item
 * PUT    /api/menu/[id] - Update item (admin)
 * DELETE /api/menu/[id] - Delete item (admin)
 */

const UpdateMenuItemSchema = z.object({
  nameEnglish: z.string().min(1).max(100).optional(),
  nameMarathi: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  price: z.number().min(0).max(10000).optional(),
  category: z.enum(['dinner', 'snack', 'beverage', 'Thali', 'special', 'none']).optional(),
  available: z.boolean().optional(),
  imageBase64: z.string().optional(),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  removeImage: z.boolean().optional(),
  isSpecial: z.boolean().optional(),
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket?.remoteAddress || '127.0.0.1';

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid menu item ID' });
  }

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid menu item ID format' });
  }

  if (req.method === 'GET') {
    const result = checkRateLimit(menuPublicRateLimit, ip);
    if (!result.allowed) return res.status(429).json({ error: 'Too many requests', retryAfter: result.resetIn });
    return handleGet(id, req, res);
  } else if (req.method === 'PUT') {
    const result = checkRateLimit(menuAdminRateLimit, ip);
    if (!result.allowed) return res.status(429).json({ error: 'Too many requests', retryAfter: result.resetIn });
    if (req.body) req.body = sanitizeObject(req.body);
    return requireAdmin((req: NextApiRequest, res: NextApiResponse) => handlePut(id, req, res))(req, res);
  } else if (req.method === 'DELETE') {
    const result = checkRateLimit(menuAdminRateLimit, ip);
    if (!result.allowed) return res.status(429).json({ error: 'Too many requests', retryAfter: result.resetIn });
    return requireAdmin((req: NextApiRequest, res: NextApiResponse) => handleDelete(id, req, res))(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

/**
 * GET /api/menu/[id]
 */
async function handleGet(id: string, req: NextApiRequest, res: NextApiResponse) {
  try {
    await connectDB();
    const item = await MenuItemModel.findById(id).lean();

    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    return res.status(200).json({
      success: true,
      data: {
        id: item._id.toString(),
        nameEnglish: item.nameEnglish,
        nameMarathi: item.nameMarathi,
        description: (item as any).description || '',
        price: item.price,
        category: item.category,
        imageBase64: (item as any).imageBase64 || (item as any).imageUrl,
        available: item.available,
        isSpecial: (item as any).isSpecial || false,
        addedAt: item.createdAt?.toISOString(),
      },
    });
  } catch (error: any) {
    console.error('Get menu item error:', error);
    return res.status(500).json({ error: 'Failed to fetch menu item' });
  }
}

/**
 * PUT /api/menu/[id]
 */
async function handlePut(id: string, req: NextApiRequest, res: NextApiResponse) {
  try {
    const body = UpdateMenuItemSchema.parse(req.body);

    await connectDB();
    const item = await MenuItemModel.findById(id);

    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    // Handle image removal
    if (body.removeImage && item.imageBase64) {
      (item as any).imageBase64 = undefined;
    }

    // Apply updates
    const { removeImage, ...updates } = body;
    Object.assign(item, updates);
    await item.save();

    console.log(`Menu item updated: ${id}`);

    return res.status(200).json({
      success: true,
      message: 'Menu item updated successfully',
      data: {
        id: item._id.toString(),
        nameEnglish: item.nameEnglish,
        nameMarathi: item.nameMarathi,
        description: (item as any).description || '',
        price: item.price,
        category: item.category,
        imageBase64: (item as any).imageBase64 || (item as any).imageUrl,
        available: item.available,
        isSpecial: (item as any).isSpecial || false,
      },
    });
  } catch (error: any) {
    console.error('Update menu item error:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }

    return res.status(500).json({ error: 'Failed to update menu item' });
  }
}

/**
 * DELETE /api/menu/[id]
 */
async function handleDelete(id: string, req: NextApiRequest, res: NextApiResponse) {
  try {
    await connectDB();
    const item = await MenuItemModel.findById(id);

    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    // Block deletion of fixed/permanent items
    if ((item as any).isFixed) {
      return res.status(403).json({ error: 'This is a fixed menu item and cannot be deleted' });
    }



    await item.deleteOne();

    console.log(`Menu item deleted: ${id}`);

    return res.status(200).json({
      success: true,
      message: 'Menu item deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete menu item error:', error);
    return res.status(500).json({ error: 'Failed to delete menu item' });
  }
}
