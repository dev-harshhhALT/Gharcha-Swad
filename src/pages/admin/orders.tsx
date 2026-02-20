import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Phone, MapPin, FileText, ChefHat, Clock, CheckCircle, AlertCircle, XCircle, X } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useToast } from '@/components/Toast';

const REJECTION_REASONS = [
  'Out of Stock',
  'Kitchen is too busy right now',
  'Item not available today',
  'Delivery address out of range',
  'Order placed after closing time',
  'Other',
];

/**
 * Admin Orders Management Page
 * View all orders and update their status
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface OrderItem {
  nameMarathi: string;
  price: number;
  quantity: number;
}

interface Order {
  _id: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  phoneNumber: string;
  deliveryAddress: string;
  notes?: string;
  createdAt: string;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
  preparing: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800',
  ready: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800',
  delivered: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700',
  cancelled: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800',
};

const statusIcons: Record<string, any> = {
  pending: AlertCircle,
  confirmed: CheckCircle,
  preparing: ChefHat,
  ready: Package,
  delivered: createCheckIcon(),
  cancelled: XCircle
};

function createCheckIcon() {
  return (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
  )
}


export default function AdminOrders() {
  const router = useRouter();
  const { showToast } = useToast();
  const [authenticated, setAuthenticated] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Rejection reason modal state
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState(REJECTION_REASONS[0]);
  const [customReason, setCustomReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);

  // Poll for new orders
  useEffect(() => {
    let lastOrderCount = 0;

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const checkNewOrders = async () => {
      try {
        const res = await fetch(`${API_URL}/api/orders?status=active`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
        });
        if (res.ok) {
          const data = await res.json();
          // Logic to notify if count increases
          if (data.data && data.data.length > lastOrderCount && lastOrderCount !== 0) {
            new Notification('New Order!', { body: 'New order received.' });
          }
          lastOrderCount = data.data?.length || 0;
        }
      } catch (e) {
        console.error("Polling error", e);
      }
    };

    const interval = setInterval(checkNewOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin/login');
      return;
    }
    setAuthenticated(true);
    fetchOrders();

    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, [activeTab, page]);

  async function fetchOrders() {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '50'); // Higher limit for active

      // Filter based on tab
      if (activeTab === 'active') {
        // We want all except delivered/cancelled
        // The API might need to support multiple statuses or we filter client side if API is limited.
        // Assuming API supports status=active alias or we handle it.
        // For now let's query 'active' if backend supports it, effectively simpler to filter client side if dataset is small
        // But let's assume we fetch all and filter client side for better UX on "Active" tab unless pagination is huge
        params.append('status', 'active'); // Assuming backend understands 'active' group
      } else {
        params.append('status', 'history'); // delivered + cancelled
      }

      const response = await fetch(`${API_URL}/api/orders?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setOrders(data.data);
        if (data.pagination) setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusUpdate(orderId: string, newStatus: string, rejectionReason?: string) {
    setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus as any } : o));

    try {
      const response = await fetch(`${API_URL}/api/orders/update-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status: newStatus, notifyCustomer: true, rejectionReason }),
      });

      if (response.ok) {
        showToast(`Order marked as ${newStatus}`, 'success');
        fetchOrders();
      } else {
        showToast('Failed to update status', 'error');
        fetchOrders();
      }
    } catch (error) {
      console.error('Update error:', error);
      fetchOrders();
    }
  }

  function handleReject(orderId: string) {
    setRejectingOrderId(orderId);
    setSelectedReason(REJECTION_REASONS[0]);
    setCustomReason('');
  }

  async function confirmReject() {
    if (!rejectingOrderId) return;
    setIsRejecting(true);
    const reason = selectedReason === 'Other' ? customReason || 'Order rejected.' : selectedReason;
    await handleStatusUpdate(rejectingOrderId, 'cancelled', reason);
    setIsRejecting(false);
    setRejectingOrderId(null);
  }

  if (!authenticated) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">

      {/* Rejection Reason Modal */}
      <AnimatePresence>
        {rejectingOrderId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setRejectingOrderId(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Reject Order</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Select a reason. An SMS will be sent to the customer.</p>
                </div>
                <button onClick={() => setRejectingOrderId(null)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                  <X size={20} className="text-gray-500" />
                </button>
              </div>

              <div className="space-y-2 mb-4">
                {REJECTION_REASONS.map(reason => (
                  <button
                    key={reason}
                    onClick={() => setSelectedReason(reason)}
                    className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium border-2 transition-all ${selectedReason === reason
                        ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'
                        : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300'
                      }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>

              {selectedReason === 'Other' && (
                <textarea
                  value={customReason}
                  onChange={e => setCustomReason(e.target.value)}
                  placeholder="Type custom reason..."
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-transparent text-sm text-gray-900 dark:text-white focus:border-red-400 outline-none resize-none mb-4"
                />
              )}

              <div className="grid grid-cols-2 gap-3 mt-4">
                <button
                  onClick={() => setRejectingOrderId(null)}
                  className="py-3 rounded-xl font-bold text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmReject}
                  disabled={isRejecting || (selectedReason === 'Other' && !customReason.trim())}
                  className="py-3 rounded-xl font-bold text-sm bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isRejecting ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <XCircle size={16} />}
                  {isRejecting ? 'Rejecting...' : 'Confirm Reject'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <Package className="text-primary-600" />
              Kitchen Orders
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Manage incoming orders and delivery status
            </p>
          </div>

          <div className="flex bg-gray-200 dark:bg-gray-800 p-1.5 rounded-xl self-start md:self-auto">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'active'
                ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
            >
              <ChefHat size={16} />
              Active Orders
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'history'
                ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
            >
              <Clock size={16} />
              Order History
            </button>
          </div>
        </header>

        <div className="flex justify-end mb-6">
          <button onClick={() => router.push('/admin/dashboard')} className="text-sm font-bold text-gray-500 hover:text-primary-600 flex items-center gap-1 transition-colors">
            ← Back to Dashboard
          </button>
        </div>

        {loading && orders.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Syncing orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No orders found</h3>
            <p className="text-gray-500">{activeTab === 'active' ? 'Great job! Kitchen is clear.' : 'No past orders yet.'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode='popLayout'>
              {orders.map((order) => {
                const StatusIcon = statusIcons[order.status] || Package;
                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={order._id}
                    className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-sm border-2 overflow-hidden flex flex-col ${statusColors[order.status]
                      }`}
                  >
                    <div className="p-5 flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="font-mono text-xs font-bold opacity-60">#{order._id.slice(-6)}</span>
                          <h3 className="text-lg font-bold flex items-center gap-2 mt-1">
                            <StatusIcon size={20} />
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </h3>
                        </div>
                        <div className="text-right">
                          <span className="block text-2xl font-display font-bold">₹{order.totalAmount}</span>
                          <span className="text-xs font-bold opacity-60">{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>

                      <div className="bg-white/50 dark:bg-black/20 rounded-xl p-3 mb-4 backdrop-blur-sm">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex justify-between items-center text-sm py-1 border-b border-black/5 dark:border-white/5 last:border-0">
                            <span className="font-medium">
                              <span className="font-bold mr-2">{item.quantity}x</span>
                              {item.nameMarathi}
                            </span>
                            <span className="opacity-70">₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2 text-sm opacity-80">
                        <div className="flex items-center gap-2">
                          <Phone size={14} /> {order.phoneNumber}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin size={14} /> <span className="truncate">{order.deliveryAddress}</span>
                        </div>
                        {order.notes && (
                          <div className="flex items-start gap-2 text-orange-600 dark:text-orange-400 font-bold bg-orange-50 dark:bg-orange-900/20 p-2 rounded-lg mt-2">
                            <FileText size={14} className="mt-0.5" /> "{order.notes}"
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Footer */}
                    {activeTab === 'active' && (
                      <div className="p-3 bg-white/50 dark:bg-black/20 backdrop-blur-md border-t border-black/5 dark:border-white/5 grid grid-cols-2 gap-2">
                        {order.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleReject(order._id)}
                              className="py-2.5 rounded-xl font-bold text-sm bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(order._id, 'confirmed')}
                              className="py-2.5 rounded-xl font-bold text-sm bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20 shadow-lg transition-all"
                            >
                              Confirm
                            </button>
                          </>
                        )}
                        {order.status === 'confirmed' && (
                          <button
                            onClick={() => handleStatusUpdate(order._id, 'preparing')}
                            className="col-span-2 py-2.5 rounded-xl font-bold text-sm bg-orange-500 text-white hover:bg-orange-600 shadow-orange-500/20 shadow-lg transition-all"
                          >
                            Start Preparing
                          </button>
                        )}
                        {order.status === 'preparing' && (
                          <button
                            onClick={() => handleStatusUpdate(order._id, 'ready')}
                            className="col-span-2 py-2.5 rounded-xl font-bold text-sm bg-green-500 text-white hover:bg-green-600 shadow-green-500/20 shadow-lg transition-all"
                          >
                            Mark Ready
                          </button>
                        )}
                        {order.status === 'ready' && (
                          <button
                            onClick={() => handleStatusUpdate(order._id, 'delivered')}
                            className="col-span-2 py-2.5 rounded-xl font-bold text-sm bg-gray-900 text-white hover:bg-black shadow-lg transition-all"
                          >
                            Complete Delivery
                          </button>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
