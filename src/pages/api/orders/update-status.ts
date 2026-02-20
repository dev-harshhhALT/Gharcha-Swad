// path: /src/pages/api/orders/update-status.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import connectDB from '@/lib/mongo';
import Order from '@/models/Order';

/**
 * POST /api/orders/update-status
 * Update order status.
 * On cancellation, sends an SMS to the customer via Twilio with the rejection reason.
 */

const UpdateStatusSchema = z.object({
  orderId: z.string(),
  status: z.enum(['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled']),
  notifyCustomer: z.boolean().default(false),
  estimatedPickupTime: z.string().datetime().nullable().optional(),
  rejectionReason: z.string().optional(), // Reason for cancellation
});

// Twilio SMS sender
async function sendSMS(to: string, body: string): Promise<boolean> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    console.warn('Twilio credentials missing. Could not send SMS.');
    return false;
  }

  // Ensure phone number has + prefix for international format
  const toFormatted = to.startsWith('+') ? to : `+91${to.replace(/^0/, '')}`;

  const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;

  const params = new URLSearchParams();
  params.append('To', toFormatted);
  params.append('From', fromNumber);
  params.append('Body', body);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Twilio SMS error:', errorData);
      return false;
    }

    console.log(`SMS sent to ${toFormatted}`);
    return true;
  } catch (error) {
    console.error('Failed to send SMS:', error);
    return false;
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await connectDB();

    const body = UpdateStatusSchema.parse(req.body);
    const order = await Order.findById(body.orderId);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const oldStatus = order.status;
    order.status = body.status;

    if (body.estimatedPickupTime) {
      order.estimatedPickupTime = new Date(body.estimatedPickupTime);
    }

    // Save rejection reason to the order if provided
    if (body.status === 'cancelled' && body.rejectionReason) {
      (order as any).rejectionReason = body.rejectionReason;
    }

    await order.save();
    console.log(`Order ${order._id} status: ${oldStatus} → ${body.status}`);

    // Send SMS notification
    if (body.notifyCustomer && order.phoneNumber) {
      const orderId = order._id.toString().slice(-6).toUpperCase();

      let message = '';
      if (body.status === 'cancelled') {
        const reason = body.rejectionReason || 'Kitchen is unavailable right now.';
        message = `Gharcha Swad 🍽️\nOrder #${orderId} has been cancelled.\nReason: ${reason}\nWe're sorry for the inconvenience. Please try ordering again later.`;
      } else {
        const statusMessages: Record<string, string> = {
          confirmed: `Your order #${orderId} has been confirmed! We are getting it ready. 🎉`,
          preparing: `Your order #${orderId} is being prepared right now! 🍲`,
          ready: `Your order #${orderId} is READY! Please collect it. ✅`,
          delivered: `Thank you for ordering from Gharcha Swad! Order #${orderId} has been delivered. 🙏`,
        };
        message = `Gharcha Swad 🍽️\n${statusMessages[body.status] || `Order #${orderId} status updated to: ${body.status}`}`;
      }

      await sendSMS(order.phoneNumber, message);
    }

    return res.status(200).json({
      success: true,
      message: 'Order status updated',
      data: order,
    });
  } catch (error: any) {
    console.error('Update status error:', error);

    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }

    return res.status(500).json({ error: 'Failed to update order status' });
  }
}
