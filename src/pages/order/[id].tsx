// path: /src/pages/order/[id].tsx
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Printer, ArrowLeft } from 'lucide-react';

/**
 * Order Confirmation Page
 * Shows order details after successful checkout
 */

import { Order } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

function Countdown({ targetDate }: { targetDate: string | Date }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date().getTime();
      const target = new Date(targetDate).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft('Ready!');
        return;
      }

      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft(`${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return <span>{timeLeft}</span>;
}

export default function OrderConfirmation() {
  const router = useRouter();
  const { id } = router.query;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, [id]);

  async function fetchOrder() {
    try {
      const response = await fetch(`${API_URL}/api/orders/${id}`);

      if (response.ok) {
        const data = await response.json();

        // Check for status change and notify
        if (order && order.status !== data.data.status) {
          notifyUser(data.data.status);
        }

        setOrder(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  }

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Poll every 10 seconds
    const interval = setInterval(() => {
      if (id) fetchOrder();
    }, 10000);

    return () => clearInterval(interval);
  }, [id, order]); // Depend on order to compare status

  function notifyUser(status: string) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const messages: Record<string, string> = {
      preparing: 'Your food is being prepared! 🍳',
      ready: 'Your order is ready! 🍽️',
      delivered: 'Order delivered. Enjoy! 🎉',
      cancelled: 'Order cancelled. ❌'
    };

    if (messages[status]) {
      new Notification('Gharcha Swad Update', {
        body: messages[status],
        icon: '/placeholder.svg'
      });
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-almond via-white to-sunflower/20 flex items-center justify-center">
        <div className="text-khaki text-xl">Loading order...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-almond via-white to-sunflower/20 flex items-center justify-center">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <XCircle size={64} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-brick mb-2">Order Not Found</h2>
          <button
            onClick={() => router.push('/')}
            className="bg-brick text-white px-6 py-2 rounded-lg mt-4"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    confirmed: 'bg-blue-100 text-blue-700 border-blue-300',
    preparing: 'bg-orange-100 text-orange-700 border-orange-300',
    ready: 'bg-green-100 text-green-700 border-green-300',
    delivered: 'bg-green-200 text-green-800 border-green-400',
    cancelled: 'bg-red-100 text-red-700 border-red-300',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-almond via-white to-sunflower/20">
      <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 max-w-3xl">
        <button
          onClick={() => router.push('/')}
          className="mb-6 flex items-center gap-2 text-khaki hover:text-brick transition font-medium"
        >
          <ArrowLeft size={20} />
          Back to Menu
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 sm:mb-8"
        >
          <div className="flex justify-center mb-3 sm:mb-4">
            <CheckCircle2 size={52} className="text-green-500" />
          </div>
          Order Received!
          {/* </h1> */}
          <p className="text-khaki text-sm sm:text-lg">Order Confirmed</p>

          {/* Preparation Timer */}
          {order.estimatedPickupTime &&
            new Date(order.estimatedPickupTime) > new Date() &&
            ['pending', 'confirmed', 'preparing'].includes(order.status) && (
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="mt-6 bg-white rounded-xl shadow-lg p-4 max-w-sm mx-auto border-2 border-primary-500"
              >
                <div className="text-sm text-gray-500 font-medium uppercase tracking-wide mb-1">Estimated Preparation Time</div>
                <div className="text-3xl font-bold text-primary-600">
                  <Countdown targetDate={order.estimatedPickupTime!} />
                </div>
                <div className="text-xs text-gray-400 mt-2">
                  Expected by {new Date(order.estimatedPickupTime!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </motion.div>
            )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl p-5 sm:p-8 mb-5 sm:mb-6"
        >
          {/* Order ID & Status */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5 sm:mb-6 pb-5 sm:pb-6 border-b-2 border-almond">
            <div>
              <div className="text-sm text-khaki/70">Order ID</div>
              <div className="font-mono text-brick font-bold">#{order._id.slice(-8)}</div>
            </div>
            <div
              className={`px-4 py-2 rounded-full border-2 font-bold capitalize ${statusColors[order.status] || statusColors.pending
                }`}
            >
              {order.status}
            </div>
          </div>

          {/* Items */}
          <div className="mb-6">
            <h3 className="text-lg sm:text-xl font-bold text-brick mb-3 sm:mb-4">Order Items:</h3>
            <div className="space-y-3">
              {order.items.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 bg-almond p-3 rounded-lg"
                >
                  <div>
                    <div className="font-bold text-brick font-marathi">
                      {item.nameMarathi}
                    </div>
                    <div className="text-xs sm:text-sm text-khaki">
                      ₹{item.price} × {item.quantity}
                    </div>
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-bronze">
                    ₹{item.price * item.quantity}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="bg-brick/10 p-4 rounded-lg mb-5 sm:mb-6">
            <div className="flex justify-between text-xl sm:text-2xl font-bold text-brick">
              <span>Total Amount:</span>
              <span>₹{order.totalAmount}</span>
            </div>
          </div>

          {/* Delivery Details */}
          <div className="space-y-3">
            <div>
              <div className="text-xs sm:text-sm text-khaki/70">Phone Number</div>
              <div className="font-bold text-brick text-sm sm:text-base">{order.phoneNumber}</div>
            </div>
            <div>
              <div className="text-xs sm:text-sm text-khaki/70">Delivery Address</div>
              <div className="font-bold text-brick text-sm sm:text-base">{order.deliveryAddress}</div>
            </div>
            {order.notes && (
              <div>
                <div className="text-xs sm:text-sm text-khaki/70">Notes</div>
                <div className="text-brick text-sm sm:text-base">{order.notes}</div>
              </div>
            )}
            <div>
              <div className="text-xs sm:text-sm text-khaki/70">Order Time</div>
              <div className="text-brick text-sm sm:text-base">
                {new Date(order.createdAt).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <button
            onClick={() => router.push('/')}
            className="flex-1 bg-bronze hover:bg-bronze/90 text-white py-3 rounded-lg font-bold transition text-sm sm:text-base"
          >
            View Menu
          </button>
          <button
            onClick={() => window.print()}
            className="flex-1 bg-khaki hover:bg-khaki/90 text-white py-3 rounded-lg font-bold transition flex items-center justify-center gap-2 text-sm sm:text-base"
          >
            <Printer size={20} />
            Print
          </button>
        </div>
      </div>
    </div >
  );
}
