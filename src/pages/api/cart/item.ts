import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongo';
import User from '@/models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * Cart Item API - Update individual items
 * 
 * PUT /api/cart/item - Update item quantity
 * DELETE /api/cart/item - Remove item from cart
 */

import { requireAuth } from '@/lib/auth';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verify authentication
  const session = requireAuth(req, res);

  if (!session || !session.phone) {
    if (session && !session.phone) {
      return res.status(400).json({ error: 'User phone number required' });
    }
    return;
  }

  const phone = session.phone;

  await connectDB();

  if (req.method === 'PUT') {
    return handlePut(phone, req, res);
  } else if (req.method === 'DELETE') {
    return handleDelete(phone, req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

import { withErrorHandler } from '@/middleware/errorHandler';

export default withErrorHandler(handler);

/**
 * PUT - Update item quantity
 */
async function handlePut(phone: string, req: NextApiRequest, res: NextApiResponse) {
  const { menuItemId, quantity } = req.body;

  if (!menuItemId || quantity === undefined) {
    return res.status(400).json({ error: 'Missing menuItemId or quantity' });
  }

  if (quantity < 0) {
    return res.status(400).json({ error: 'Quantity cannot be negative' });
  }

  const user = await User.findOne({ phone });

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (quantity === 0) {
    // Remove item if quantity is 0
    user.cart = user.cart.filter(item => item.menuItemId !== menuItemId);
  } else {
    // Update quantity
    const itemIndex = user.cart.findIndex(item => item.menuItemId === menuItemId);

    if (itemIndex === -1) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    user.cart[itemIndex].quantity = quantity;
  }

  await user.save();

  return res.status(200).json({
    success: true,
    message: quantity === 0 ? 'Item removed from cart' : 'Quantity updated',
    cart: user.cart,
    totalItems: user.cart.reduce((sum, item) => sum + item.quantity, 0),
    totalAmount: user.cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
  });
}

/**
 * DELETE - Remove item from cart
 */
async function handleDelete(phone: string, req: NextApiRequest, res: NextApiResponse) {
  const { menuItemId } = req.query;

  if (!menuItemId || typeof menuItemId !== 'string') {
    return res.status(400).json({ error: 'Missing menuItemId' });
  }

  const user = await User.findOne({ phone });

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  user.cart = user.cart.filter(item => item.menuItemId !== menuItemId);
  await user.save();

  return res.status(200).json({
    success: true,
    message: 'Item removed from cart',
    cart: user.cart,
    totalItems: user.cart.reduce((sum, item) => sum + item.quantity, 0),
    totalAmount: user.cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
  });
}
