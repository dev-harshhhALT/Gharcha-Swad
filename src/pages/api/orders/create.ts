// path: /src/pages/api/orders/create.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import connectDB from '@/lib/mongo';
import Order from '@/models/Order';
import { requireAuth } from '@/lib/auth'; // updated import
import { getShopSettings } from '@/models/ShopSettings';
import { withRateLimit, orderRateLimit } from '@/middleware/rateLimit';
import { withSanitization } from '@/middleware/sanitize';

const OrderItemSchema = z.object({
  menuItemId: z.string(),
  nameMarathi: z.string().max(200),
  price: z.number().min(0),
  quantity: z.number().min(1).max(50),
});

const CreateOrderSchema = z.object({
  phoneNumber: z.string().regex(/^[0-9]{10}$/, 'Phone number must be 10 digits'),
  deliveryAddress: z.string().min(5, 'Address must be at least 5 characters').max(500),
  notes: z.string().max(500).optional(),
  items: z.array(OrderItemSchema).min(1, 'Order must have at least one item').max(20),
  totalAmount: z.number().min(0),
});

async function createOrderHandler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Require user authentication
  const session = requireAuth(req, res);

  if (!session) {
    return; // response handled by requireAuth
  }

  await connectDB();

  const shopSettings = await getShopSettings();
  if (!shopSettings.isOpen) {
    return res.status(403).json({
      error: 'Shop is closed',
      message: shopSettings.closedMessage || 'Shop is currently closed'
    });
  }

  const body = CreateOrderSchema.parse(req.body);

  const order = await Order.create({
    user: session.userId,
    items: body.items.map((item: { menuItemId: any; nameMarathi: any; price: any; quantity: any; }) => ({
      menuItem: item.menuItemId,
      nameMarathi: item.nameMarathi,
      price: item.price,
      quantity: item.quantity,
    })),
    totalAmount: body.totalAmount,
    status: 'pending',
    phoneNumber: body.phoneNumber,
    deliveryAddress: body.deliveryAddress,
    notes: body.notes,
  });

  console.log(`Order created: ${order._id} by user ${session.userId}`);

  return res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: order,
  });
}

// Wrap with rate limiting (10/min), input sanitization, and error handling
import { withErrorHandler } from '@/middleware/errorHandler';

export default withErrorHandler(withSanitization(withRateLimit(orderRateLimit)(createOrderHandler)));
