import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/router';
import { getAuthToken } from '@/lib/userAuth';
import { Order } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export function NotificationBell() {
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);

  useEffect(() => {
    // Only check if user is logged in
    const token = getAuthToken();
    if (!token) return;

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // Check every 15s

    return () => clearInterval(interval);
  }, []);

  async function fetchNotifications() {
    try {
      const token = getAuthToken();
      if (!token) return;

      const response = await fetch(`${API_URL}/api/orders/user`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        const active = data.data.filter((o: Order) =>
          ['preparing', 'ready', 'delivered'].includes(o.status)
        );

        // Simple unread logic: Number of active orders not viewed
        // In a real app, track 'read' status by ID. 
        // For now, if dropdown is closed, count active orders as unread if status changed (simplified)
        // We'll just show active orders count
        setActiveOrders(active);
        setUnreadCount(active.length);
      }
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
      >
        <Bell size={24} className="text-gray-600 dark:text-gray-300" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 h-5 w-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-xl shadow-xl z-50 border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="p-3 border-b border-gray-200 dark:border-gray-700 font-bold text-gray-700 dark:text-gray-200">
              Notifications
            </div>
            <div className="max-h-96 overflow-y-auto">
              {activeOrders.length === 0 ? (
                <div className="p-4 text-center text-gray-500 dark:text-gray-400 text-sm">
                  No active orders
                </div>
              ) : (
                activeOrders.map((order) => (
                  <div
                    key={order._id}
                    onClick={() => router.push(`/order/${order._id}`)}
                    className="p-3 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-sm text-primary-600">Order #{order._id.slice(-4)}</span>
                      <span className="text-xs text-gray-500">{new Date(order.updatedAt || order.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">
                      Status: <span className="font-medium capitalize">{order.status}</span>
                    </div>
                    {order.estimatedPickupTime && (
                      <div className="text-xs text-primary-500 mt-1">
                        Pickup: {new Date(order.estimatedPickupTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
