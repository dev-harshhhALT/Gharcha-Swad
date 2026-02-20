import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { Clock, ShoppingBag, ArrowRight, RefreshCw, Calendar, User } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { isUserAuthenticated, getUserAuthHeaders } from '@/lib/userAuth';
import { useCartStore } from '@/stores/cart';
import { useToast } from '@/components/Toast';
import { NotificationBell } from '@/components/NotificationBell';
import { Order } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

export default function MyOrders() {
  const router = useRouter();
  const { t } = useLanguage();
  const { addItem } = useCartStore();
  const { showToast } = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isUserAuthenticated()) {
      router.push('/');
      return;
    }
    fetchOrders();
  }, []);

  async function fetchOrders() {
    try {
      const response = await fetch(`${API_URL}/api/orders/user`, {
        headers: getUserAuthHeaders(),
      });

      if (response.ok) {
        const data = await response.json();
        setOrders(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleReorder(order: Order) {
    order.items.forEach((item) => {
      addItem({
        id: item.menuItem,
        nameMarathi: item.nameMarathi,
        nameEnglish: item.nameMarathi, // Fallback if english name missed in history
        price: item.price,
      });
    });
    showToast('Items added to cart!', 'success');
    router.push('/cart');
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ShoppingBag size={24} className="text-primary-600" />
            My Orders
          </h1>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <button
              onClick={() => router.push('/profile')}
              className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition"
              title="My Profile"
            >
              <User size={20} />
            </button>
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 px-4 py-2 rounded-lg font-bold text-sm transition"
            >
              <ArrowRight size={16} className="rotate-180" />
              Back to Menu
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {orders.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold text-gray-600 dark:text-gray-300">No orders yet</h2>
            <p className="text-gray-400 mb-6">Hungry? Place your first order now!</p>
            <button
              onClick={() => router.push('/')}
              className="bg-primary-600 text-white px-6 py-2 rounded-full font-bold shadow-lg hover:bg-primary-700 transition"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, index) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          order.status === 'ready' ? 'bg-blue-100 text-blue-700' :
                            'bg-yellow-100 text-yellow-700'
                        }`}>
                        {order.status}
                      </span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Calendar size={12} />
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="font-mono text-xs text-gray-400">#{order._id.slice(-6)}</p>
                  </div>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">₹{order.totalAmount}</p>
                </div>

                <div className="space-y-1 mb-4">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                      <span>{item.quantity}x {item.nameMarathi}</span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                  <button
                    onClick={() => router.push(`/order/${order._id}`)}
                    className="text-primary-600 font-medium text-sm flex items-center gap-1 hover:underline"
                  >
                    View Details <ArrowRight size={16} />
                  </button>

                  <button
                    onClick={() => handleReorder(order)}
                    className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1.5 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                  >
                    <RefreshCw size={14} />
                    Re-order
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
