// path: /src/pages/cart.tsx
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore, CartItem } from '@/stores/cart';
import { useLanguage } from '@/hooks/useLanguage';
import { AnimatedCart, AnimatedPlate } from '@/components/AnimatedIcons';
import LoginModal from '@/components/LoginModal';
import { isUserAuthenticated } from '@/lib/userAuth';
import { useToast } from '@/components/Toast';

export default function CartPage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const { showToast } = useToast();
  const [hydrated, setHydrated] = useState(false);
  const { items, totalItems, totalAmount, updateQuantity, removeItem, clearCart, loadFromServer } = useCartStore();
  const [showCheckout, setShowCheckout] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    setHydrated(true);
    // If authenticated, load cart from server
    if (isUserAuthenticated()) {
      loadFromServer();
    }
  }, []);

  if (!hydrated) {
    return null;
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-orange-50 to-amber-100 dark:from-gray-900 dark:via-gray-800 dark:to-black flex items-center justify-center p-3 sm:p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-gray-800 rounded-3xl p-8 sm:p-12 text-center shadow-2xl border-4 border-primary-200 dark:border-gray-700 max-w-md"
        >
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900 dark:to-primary-800 rounded-full flex items-center justify-center mx-auto mb-5 sm:mb-6">
            <AnimatedCart size={40} className="text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2 sm:mb-3">
            {t('cartEmpty')}
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-6 sm:mb-8">Add some delicious items to get started!</p>
          <button
            onClick={() => router.push('/')}
            className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border-2 border-primary-600"
          >
            {t('viewMenu')}
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-orange-50 to-amber-100 dark:from-gray-900 dark:via-gray-800 dark:to-black">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-700 dark:to-primary-800 shadow-lg border-b-4 border-primary-800"
      >
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <button
              onClick={() => router.push('/')}
              className="px-3 py-2 sm:p-3 bg-white/20 hover:bg-white/30 rounded-lg sm:rounded-xl transition text-white font-bold text-sm sm:text-base"
            >
              ← Back
            </button>
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                {t('myCart')}
              </h1>
              <p className="text-orange-100 font-semibold text-sm sm:text-base">{totalItems} {t('items')}</p>
            </div>
          </div>
        </div>
      </motion.header>

      <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 sm:p-6 border-2 border-gray-200 dark:border-gray-700 hover:border-primary-500 dark:hover:border-primary-500 hover:shadow-xl transition-all duration-300"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
                    {/* Image */}
                    <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-gradient-to-br from-orange-200 to-amber-200 dark:from-orange-900 dark:to-amber-900 flex-shrink-0 border-2 border-primary-300 dark:border-primary-700">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.nameEnglish}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <AnimatedPlate size={36} className="text-primary-600 dark:text-primary-400" />
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white truncate">
                        {item.nameEnglish}
                      </h3>
                      <p className="text-primary-600 dark:text-primary-400 font-bold text-xl sm:text-2xl mt-1.5 sm:mt-2">
                        ₹{item.price}
                      </p>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 bg-gray-100 dark:bg-gray-700 rounded-xl p-2 border-2 border-gray-200 dark:border-gray-600 self-start sm:self-auto">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-9 h-9 sm:w-10 sm:h-10 bg-white dark:bg-gray-600 hover:bg-primary-500 hover:text-white dark:hover:bg-primary-600 text-gray-800 dark:text-white rounded-lg font-bold transition shadow-sm border-2 border-gray-300 dark:border-gray-500"
                      >
                        −
                      </button>
                      <span className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white w-8 sm:w-10 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-9 h-9 sm:w-10 sm:h-10 bg-white dark:bg-gray-600 hover:bg-primary-500 hover:text-white dark:hover:bg-primary-600 text-gray-800 dark:text-white rounded-lg font-bold transition shadow-sm border-2 border-gray-300 dark:border-gray-500"
                      >
                        +
                      </button>
                    </div>

                    {/* Subtotal & Remove */}
                    <div className="w-full sm:w-auto sm:text-right flex items-center justify-between sm:block">
                      <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                        ₹{item.price * item.quantity}
                      </p>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-bold transition border-2 border-red-500 px-3 sm:px-4 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-sm sm:text-base"
                      >
                        {t('remove')}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-5 sm:p-8 lg:sticky lg:top-24 border-4 border-primary-200 dark:border-gray-700"
            >
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-5 sm:mb-6">
                {t('orderSummary')}
              </h2>

              <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8 text-sm sm:text-lg">
                <div className="flex justify-between text-gray-700 dark:text-gray-300 font-semibold">
                  <span>Subtotal ({totalItems} {t('items')})</span>
                  <span className="font-bold">₹{totalAmount}</span>
                </div>
                <div className="flex justify-between text-gray-700 dark:text-gray-300 font-semibold">
                  <span>{t('delivery')}</span>
                  <span className="text-green-600 dark:text-green-400 font-bold">{t('free')}</span>
                </div>
                <div className="border-t-2 border-gray-300 dark:border-gray-600 pt-4"></div>
                <div className="flex justify-between text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                  <span>{t('total')}</span>
                  <span className="text-primary-600 dark:text-primary-400">₹{totalAmount}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  if (isUserAuthenticated()) {
                    setShowCheckout(true);
                  } else {
                    setShowLogin(true);
                  }
                }}
                className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white py-3.5 sm:py-5 rounded-xl font-bold text-base sm:text-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 mb-3 sm:mb-4 border-2 border-primary-600"
              >
                {t('checkout')}
              </button>

              <button
                onClick={() => {
                  if (confirm('Clear all items from cart?')) {
                    clearCart();
                  }
                }}
                className="w-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white py-3.5 sm:py-4 rounded-xl font-bold text-sm sm:text-base transition border-2 border-gray-300 dark:border-gray-600"
              >
                {t('clearCart')}
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Login Modal */}
      <LoginModal
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
        onSuccess={() => {
          setShowLogin(false);
          setShowCheckout(true);
        }}
      />

      {/* Checkout Modal */}
      <AnimatePresence>
        {showCheckout && (
          <CheckoutModal
            onClose={() => setShowCheckout(false)}
            totalAmount={totalAmount}
            items={items}
            language={language}
            t={t}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

interface CheckoutModalProps {
  onClose: () => void;
  totalAmount: number;
  items: CartItem[];
  language: string;
  t: (key: string) => string;
}

function CheckoutModal({ onClose, totalAmount, items, language, t }: CheckoutModalProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const { clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const userToken = localStorage.getItem('userToken');
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(userToken ? { 'Authorization': `Bearer ${userToken}` } : {}),
        },
        body: JSON.stringify({
          phoneNumber: phone,
          deliveryAddress,
          notes,
          items: items.map((item) => ({
            menuItemId: item.id,
            nameMarathi: item.nameMarathi,
            price: item.price,
            quantity: item.quantity,
          })),
          totalAmount,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        showToast(t('orderPlaced'), 'success');
        clearCart();
        router.push(`/order/${data.data._id}`);
      } else {
        const error = await response.json();
        showToast(`Error: ${error.error}`, 'error');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      showToast('Failed to place order', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-6 sm:p-10 max-w-md w-full border-4 border-primary-200 dark:border-gray-700"
      >
        <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6 sm:mb-8">
          {t('checkout')}
        </h2>

        <form onSubmit={handleCheckout} className="space-y-5 sm:space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
              {t('phone')} *
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              pattern="[0-9]{10}"
              className="w-full px-4 py-3 sm:py-4 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition font-medium text-base sm:text-lg"
              placeholder="9876543210"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
              {t('address')} *
            </label>
            <textarea
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              required
              rows={3}
              className="w-full px-4 py-3 sm:py-4 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition resize-none font-medium"
              placeholder="Enter your full address"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
              {t('notes')} (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full px-4 py-3 sm:py-4 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition resize-none font-medium"
              placeholder="Any special instructions..."
            />
          </div>

          <div className="bg-gradient-to-r from-primary-50 to-amber-50 dark:from-primary-900/20 dark:to-amber-900/20 p-4 sm:p-6 rounded-xl border-2 border-primary-300 dark:border-primary-700">
            <div className="flex justify-between font-bold text-gray-900 dark:text-white text-xl sm:text-2xl">
              <span>{t('total')}:</span>
              <span className="text-primary-600 dark:text-primary-400">₹{totalAmount}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-3 sm:pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg transition border-2 border-gray-300 dark:border-gray-600"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed border-2 border-primary-600"
            >
              {loading ? 'Processing...' : t('placeOrder')}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}


