// path: /src/pages/api/menu/index.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import connectDB from '@/lib/mongo';
import MenuItemModel from '@/models/MenuItem';
import cache from '@/lib/cache';
import { getShopSettings } from '@/models/ShopSettings';
import { requireAdmin } from '@/middleware/auth';
import { checkRateLimit, menuPublicRateLimit, menuAdminRateLimit } from '@/middleware/rateLimit';
import { sanitizeObject } from '@/middleware/sanitize';
import { uploadImage } from '@/lib/cloudinary';

// Increase body size limit for base64 images
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

/**
 * MENU API - All items stored in MongoDB
 * 
 * GET /api/menu - Fetch all menu items
 * POST /api/menu - Create a new menu item (admin only)
 */

const CreateMenuItemSchema = z.object({
  nameEnglish: z.string().min(1, 'English name is required').max(100),
  nameMarathi: z.string().min(1, 'Marathi name is required').max(100),
  description: z.string().max(500).optional(),
  price: z.number().min(0, 'Price must be positive').max(10000),
  category: z.enum(['dinner', 'snack', 'beverage', 'Thali', 'special', 'none']),
  available: z.boolean().default(true),
  imageBase64: z.string().optional(),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  isSpecial: z.boolean().optional().default(false),
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Get client IP for rate limiting
  const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket?.remoteAddress || '127.0.0.1';

  if (req.method === 'GET') {
    const result = checkRateLimit(menuPublicRateLimit, ip);
    res.setHeader('X-RateLimit-Remaining', result.remaining);
    if (!result.allowed) {
      return res.status(429).json({ error: 'Too many requests', retryAfter: result.resetIn });
    }
    return handleGet(req, res);
  } else if (req.method === 'POST') {
    const result = checkRateLimit(menuAdminRateLimit, ip);
    if (!result.allowed) {
      return res.status(429).json({ error: 'Too many requests', retryAfter: result.resetIn });
    }
    // Sanitize input for POST
    if (req.body) req.body = sanitizeObject(req.body);
    return requireAdmin(handlePost)(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

/**
 * GET /api/menu
 * Returns all menu items
 */
async function handleGet(req: NextApiRequest, res: NextApiResponse) {
  // Browser/CDN cache: 30s fresh, 5 min stale-while-revalidate
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=300');

  try {
    // Build a cache key from query params
    const cacheKey = `menu:${JSON.stringify(req.query)}`;
    const cached = cache.get<any>(cacheKey);
    if (cached) {
      return res.status(200).json(cached);
    }

    await connectDB();

    const { category, available, page, limit } = req.query;

    const query: any = {};

    if (category && typeof category === 'string' && category !== 'all') {
      query.category = category;
    }

    if (available === 'true') {
      query.available = true;
    }

    const shopSettings = await getShopSettings();

    // Pagination logic
    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 0; // 0 means all
    const skip = (pageNum - 1) * limitNum;

    // Exclude imageBase64 field to reduce payload size, prefer imageUrl
    let queryBuilder = MenuItemModel.find(query)
      .select('-imageBase64')
      .sort({ available: -1, category: 1, nameEnglish: 1 })
      .lean();

    // Apply pagination if limit is > 0
    if (limitNum > 0) {
      queryBuilder = queryBuilder.skip(skip).limit(limitNum) as any;
    }

    const items = await queryBuilder;
    const total = await MenuItemModel.countDocuments(query);

    const formattedItems = items.map((item: any) => ({
      ...item,
      id: item._id.toString(),
      _id: item._id.toString(),
      // Use Cloudinary URL if available, otherwise fallback to specific image endpoint or placeholder
      // Note: We are NOT sending imageBase64 in the list to keep it light.
      // If legacy imageBase64 exists but no imageUrl, the frontend should use /api/menu/:id/image
      imageUrl: item.imageUrl || (item.imageBase64 ? `/api/menu/${item._id}/image` : null)
    }));

    const responseData = {
      success: true,
      shopClosed: !shopSettings.isOpen,
      closedMessage: shopSettings.closedMessage,
      data: formattedItems,
      pagination: limitNum > 0 ? {
        total,
        pages: Math.ceil(total / limitNum),
        page: pageNum,
        limit: limitNum,
      } : undefined,
    };

    // Cache for 30 seconds
    cache.set(cacheKey, responseData, 30);

    return res.status(200).json(responseData);
  } catch (error: any) {
    console.error('Menu fetch error:', error);
    return res.status(500).json({ error: 'Failed to fetch menu' });
  }
}

/**
 * POST /api/menu
 * Creates a new menu item
 * Uploads image to Cloudinary if provided
 */
async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const body = CreateMenuItemSchema.parse(req.body);

    await connectDB();

    let imageUrl = '';

    // Upload image to Cloudinary if provided
    if (body.imageBase64) {
      try {
        imageUrl = await uploadImage(body.imageBase64, 'gharcha-swad-menu');
      } catch (uploadError) {
        console.error('Cloudinary upload failed, falling back to database storage (Not Recommended)', uploadError);
        // Fallback: We still save the item, but maybe without the URL or keep base64
        // In strict production, we might want to fail here. 
        // For now, let's allow fallback to base64 if credentials are missing
      }
    }

    // Determine what to save
    // If upload succeeded, we save imageUrl and CLEAR imageBase64 to save space
    // If upload failed (e.g. no creds), we keep imageBase64 as fallback
    const itemData = {
      ...body,
      imageUrl: imageUrl || undefined,
      imageBase64: imageUrl ? undefined : body.imageBase64, // Only keep base64 if no cloud URL
    };

    const menuItem = new MenuItemModel(itemData);
    await menuItem.save();

    console.log(`Menu item added: ${body.nameEnglish} (${body.category}). Image: ${imageUrl ? 'Cloud' : 'DB'}`);

    return res.status(201).json({
      success: true,
      message: `${body.category} added successfully`,
      data: {
        id: menuItem._id.toString(),
        imageUrl: menuItem.imageUrl,
        addedAt: menuItem.createdAt.toISOString(),
      },
    });
  } catch (error: any) {
    console.error('Add menu item error:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }

    return res.status(500).json({ error: 'Failed to add menu item', details: error.message });
  }
}
