import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import connectDB from '@/lib/mongo';
import ShopSettings, { getShopSettings } from '@/models/ShopSettings';
import { requireAdmin } from '@/middleware/auth';
import { checkRateLimit, menuPublicRateLimit, menuAdminRateLimit } from '@/middleware/rateLimit';
import { sanitizeObject } from '@/middleware/sanitize';

/**
 * SHOP STATUS API
 * 
 * GET /api/admin/shop-status - Get current status (Public)
 * PUT /api/admin/shop-status - Toggle status (Admin only)
 */

const UpdateShopStatusSchema = z.object({
  isOpen: z.boolean(),
  closedMessage: z.string().max(200).optional(),
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket?.remoteAddress || '127.0.0.1';

  try {
    if (req.method === 'GET') {
      // Public route, slightly higher rate limit
      const result = checkRateLimit(menuPublicRateLimit, ip);
      if (!result.allowed) {
        return res.status(429).json({ error: 'Too many requests', retryAfter: result.resetIn });
      }
      return handleGet(req, res);
    } else if (req.method === 'PUT') {
      // Admin only
      const result = checkRateLimit(menuAdminRateLimit, ip);
      if (!result.allowed) {
        return res.status(429).json({ error: 'Too many requests', retryAfter: result.resetIn });
      }

      if (req.body) req.body = sanitizeObject(req.body);
      return requireAdmin(handlePut)(req, res);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Shop status API error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function handleGet(req: NextApiRequest, res: NextApiResponse) {
  await connectDB();
  const settings = await getShopSettings();

  // Cache for 1 minute
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30');

  return res.status(200).json({
    success: true,
    isOpen: settings.isOpen,
    closedMessage: settings.closedMessage,
    updatedAt: settings.updatedAt,
  });
}

async function handlePut(req: NextApiRequest, res: NextApiResponse) {
  try {
    const body = UpdateShopStatusSchema.parse(req.body);

    await connectDB();
    const settings = await getShopSettings();

    settings.isOpen = body.isOpen;
    if (body.closedMessage !== undefined) {
      settings.closedMessage = body.closedMessage;
    }
    settings.updatedAt = new Date();
    // In a real app we might track who updated it from the user context

    await settings.save();

    console.log(`Shop status updated: ${settings.isOpen ? 'OPEN' : 'CLOSED'}`);

    return res.status(200).json({
      success: true,
      message: `Shop is now ${settings.isOpen ? 'OPEN' : 'CLOSED'}`,
      data: {
        isOpen: settings.isOpen,
        closedMessage: settings.closedMessage,
        updatedAt: settings.updatedAt,
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }
    throw error;
  }
}
