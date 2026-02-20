// path: /src/pages/api/cart/index.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * Cart API - User-specific cart management
 * 
 * GET /api/cart - Get user's cart
 * POST /api/cart - Sync cart to server
 * PUT /api/cart - Update entire cart
 * DELETE /api/cart - Clear cart
 */

import { requireAuth } from '@/lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verify authentication
  const session = requireAuth(req, res);

  if (!session || !session.phone) {
    // Response already sent by requireAuth or missing phone
    if (session && !session.phone) {
      return res.status(400).json({ error: 'User phone number required' });
    }
    return;
  }

  try {
    const phone = session.phone;

    await connectDB();

    if (req.method === 'GET') {
      return handleGet(phone, req, res);
    } else if (req.method === 'POST') {
      return handlePost(phone, req, res);
    } else if (req.method === 'PUT') {
      return handlePut(phone, req, res);
    } else if (req.method === 'DELETE') {
      return handleDelete(phone, req, res);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error: any) {
    console.error('Cart API error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * GET - Fetch user's cart from MongoDB
 */
async function handleGet(phone: string, req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await User.findOne({ phone }).select('cart');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      cart: user.cart || [],
      totalItems: user.cart?.reduce((sum, item) => sum + item.quantity, 0) || 0,
      totalAmount: user.cart?.reduce((sum, item) => sum + item.price * item.quantity, 0) || 0,
    });
  } catch (error: any) {
    console.error('Get cart error:', error);
    return res.status(500).json({ error: 'Failed to fetch cart' });
  }
}

/**
 * POST - Add single item to cart
 */
async function handlePost(phone: string, req: NextApiRequest, res: NextApiResponse) {
  try {
    const { menuItemId, nameMarathi, nameEnglish, price, imageUrl } = req.body;

    if (!menuItemId || !nameMarathi || price === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if item already exists in cart
    const existingItemIndex = user.cart.findIndex(item => item.menuItemId === menuItemId);

    if (existingItemIndex !== -1) {
      // Increment quantity
      user.cart[existingItemIndex].quantity += 1;
    } else {
      // Add new item
      user.cart.push({
        menuItemId,
        nameMarathi,
        nameEnglish,
        price,
        quantity: 1,
        imageUrl,
        addedAt: new Date(),
      });
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Item added to cart',
      cart: user.cart,
      totalItems: user.cart.reduce((sum, item) => sum + item.quantity, 0),
      totalAmount: user.cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    });
  } catch (error: any) {
    console.error('Add to cart error:', error);
    return res.status(500).json({ error: 'Failed to add item to cart' });
  }
}

/**
 * PUT - Replace entire cart (used for sync from client)
 */
async function handlePut(phone: string, req: NextApiRequest, res: NextApiResponse) {
  try {
    const { cart } = req.body;

    if (!Array.isArray(cart)) {
      return res.status(400).json({ error: 'Cart must be an array' });
    }

    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Replace cart with synced data
    user.cart = cart.map(item => ({
      ...item,
      addedAt: item.addedAt || new Date(),
    }));

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Cart synced successfully',
      cart: user.cart,
      totalItems: user.cart.reduce((sum, item) => sum + item.quantity, 0),
      totalAmount: user.cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    });
  } catch (error: any) {
    console.error('Sync cart error:', error);
    return res.status(500).json({ error: 'Failed to sync cart' });
  }
}

/**
 * DELETE - Clear cart
 */
async function handleDelete(phone: string, req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.cart = [];
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Cart cleared successfully',
      cart: [],
      totalItems: 0,
      totalAmount: 0,
    });
  } catch (error: any) {
    console.error('Clear cart error:', error);
    return res.status(500).json({ error: 'Failed to clear cart' });
  }
}
