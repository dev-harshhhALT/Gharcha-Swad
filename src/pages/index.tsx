// path: /src/pages/index.tsx
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { UtensilsCrossed, Clock, User, LogOut as LogOutIcon, Search } from 'lucide-react';
import { useCartStore } from '@/stores/cart';
import Fuse from 'fuse.js';
import { useLanguage } from '@/hooks/useLanguage';
import { ThemeToggle } from '@/components/ThemeToggle';
import { AnimatedPlate, AnimatedCart } from '@/components/AnimatedIcons';
import { NotificationBell } from '@/components/NotificationBell';
import { isUserAuthenticated, getUserPhone, clearUserAuth } from '@/lib/userAuth';
import dynamic from 'next/dynamic';
import { MenuCard } from '@/components/MenuCard';
import { SkeletonCard } from '@/components/SkeletonCard';
import { CookieBanner } from '@/components/CookieBanner';
import { HeroSection } from '@/components/HeroSection';
import { ScrollReveal } from '@/components/ScrollReveal';

const LoginModal = dynamic(() => import('@/components/LoginModal'), {
  ssr: false,
  loading: () => null,
});

const API_URL = typeof window === 'undefined'
  ? (process.env.NEXT_PUBLIC_API_URL || '')
  : '';

import { MenuItem } from '@/types';
import { SEO } from '@/components/SEO';

export default function Home() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [timeRemaining, setTimeRemaining] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [shopClosed, setShopClosed] = useState(false);
  const [nextAvailability, setNextAvailability] = useState<any>(null);
  const { addItem, totalItems, totalAmount } = useCartStore();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userPhone, setUserPhone] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingItem, setPendingItem] = useState<MenuItem | null>(null);

  const categories = [
    { id: 'all', name: t('all') },
    { id: 'Thali', name: t('Thali') },
    { id: 'special', name: '⭐ ' + t('special') },
    { id: 'dinner', name: t('dinner') },
    { id: 'snack', name: t('snack') },
    { id: 'beverage', name: t('beverage') },
  ];


  // Filter items based on search query
  const filteredItems = (() => {
    if (!searchQuery) {
      if (selectedCategory && selectedCategory !== 'all') {
        return menuItems.filter(item => item.category === selectedCategory);
      }
      return menuItems.filter(item => item.category !== 'beverage');
    }

    const fuse = new Fuse(menuItems, {
      keys: ['nameEnglish', 'nameMarathi', 'description'],
      threshold: 0.3, // 0.0 = perfect match, 1.0 = match anything
      distance: 100,
    });

    const result = fuse.search(searchQuery).map((res: { item: any; }) => res.item);

    // Apply category filter on top of search results if needed
    if (selectedCategory && selectedCategory !== 'all') {
      return result.filter((item: { category: string; }) => item.category === selectedCategory);
    }

    return result;
  })();

  useEffect(() => {
    fetchMenu();
    checkAuth();
    const interval = setInterval(fetchMenu, 30000);
    return () => clearInterval(interval);
  }, []);

  async function checkAuth() {
    // Optimistic check
    const localAuth = isUserAuthenticated();
    if (localAuth) {
      setIsAuthenticated(true);
      setUserPhone(getUserPhone());
    }

    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setIsAuthenticated(true);
        setUserPhone(data.user.phone);
      } else {
        // If server says unauthorized, clear local state
        if (localAuth) {
          clearUserAuth();
          setIsAuthenticated(false);
          setUserPhone(null);
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    }
  }

  function handleLogout() {
    clearUserAuth(); // Clear local storage
    // Call server to clear cookies
    fetch('/api/auth/logout', { method: 'POST' }).catch(console.error);
    setIsAuthenticated(false);
    setUserPhone(null);
  }

  async function fetchMenu() {
    try {
      setLoading(true);
      const params = new URLSearchParams({});
      if (selectedCategory && selectedCategory !== 'all') {
        params.append('category', selectedCategory);
      }

      const baseUrl = API_URL ? API_URL.replace(/\/$/, '') : '';
      const response = await fetch(`${baseUrl}/api/menu?${params.toString()}`);

      if (response.ok) {
        const data = await response.json();
        setMenuItems(data.data);
        setShopClosed(data.shopClosed || false);
        setNextAvailability(data.nextAvailability || null);

        if (data.stats && data.stats.timeUntilExpiry) {
          const hours = Math.floor(data.stats.timeUntilExpiry / (1000 * 60 * 60));
          const minutes = Math.floor((data.stats.timeUntilExpiry % (1000 * 60 * 60)) / (1000 * 60));
          setTimeRemaining(`${hours}h ${minutes}m`);
        } else {
          setTimeRemaining(null);
        }
      }
    } catch (error) {
      console.error('Failed to fetch menu:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMenu();
  }, [selectedCategory]);

  function handleAddToCart(item: MenuItem) {
    if (!isAuthenticated) {
      setPendingItem(item);
      setShowLoginModal(true);
      return;
    }
    addItem({
      id: item.id || item._id,
      nameMarathi: item.nameMarathi,
      nameEnglish: item.nameEnglish,
      price: item.price,
      imageUrl: item.imageBase64 || `/api/menu/${item.id || item._id}/image`,
    });
  }

  function handleLoginSuccess() {
    setShowLoginModal(false);
    checkAuth();
    // Add the pending item after login
    if (pendingItem) {
      addItem({
        id: pendingItem.id || pendingItem._id,
        nameMarathi: pendingItem.nameMarathi,
        nameEnglish: pendingItem.nameEnglish,
        price: pendingItem.price,
        imageUrl: pendingItem.imageBase64 || `/api/menu/${pendingItem.id || pendingItem._id}/image`,
      });
      setPendingItem(null);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-orange-50 to-amber-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <SEO />
      {/* Header with colored background */}
      {/* Glassmorphic Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="sticky top-0 left-0 right-0 z-50 transition-all duration-300 backdrop-blur-xl bg-white/70 dark:bg-gray-950/70 border-b border-white/20 dark:border-gray-800/30 shadow-sm supports-[backdrop-filter]:bg-white/50 supports-[backdrop-filter]:dark:bg-gray-950/50"
      >
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo + Name */}
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => router.push('/')}>
              <div className="w-12 h-12 flex items-center justify-center transform group-hover:scale-105 transition-transform duration-300">
                <img src="/logo-circle.png" alt="Gharcha Swad Logo" className="w-full h-full object-contain drop-shadow-md rounded-full" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-orange-600 dark:from-primary-400 dark:to-orange-400 leading-none">
                  {t('appName')}
                </h1>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium tracking-wide">
                  {t('tagline')}
                </p>
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Theme Toggle */}
              <div className="bg-gray-100/50 dark:bg-gray-800/50 rounded-full p-1 hover:bg-gray-200/50 dark:hover:bg-gray-700/50 transition">
                <ThemeToggle />
              </div>

              {/* Notifications */}
              <div className="bg-gray-100/50 dark:bg-gray-800/50 rounded-full p-1 hover:bg-gray-200/50 dark:hover:bg-gray-700/50 transition">
                <NotificationBell />
              </div>

              {/* Auth */}
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => router.push('/profile')}
                    className="w-10 h-10 rounded-full bg-gradient-to-tr from-green-500 to-emerald-600 flex items-center justify-center text-white shadow-md hover:shadow-lg hover:scale-105 transition-all active:scale-95"
                    title="My Profile"
                  >
                    <User size={20} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="px-5 py-2 rounded-full font-semibold text-sm bg-black/5 dark:bg-white/10 text-gray-900 dark:text-white hover:bg-black/10 dark:hover:bg-white/20 transition-all backdrop-blur-sm"
                >
                  Login
                </button>
              )}

              {/* Cart button */}
              <button
                onClick={() => router.push('/cart')}
                className="relative group bg-black/90 dark:bg-white/90 text-white dark:text-black px-4 py-2.5 rounded-full font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2 backdrop-blur-md"
              >
                <div className="relative">
                  <AnimatedCart size={20} />
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border-2 border-white dark:border-black">
                      {totalItems}
                    </span>
                  )}
                </div>
                {totalAmount > 0 && (
                  <span className="text-sm font-bold border-l border-white/20 dark:border-black/20 pl-2 ml-1">
                    ₹{totalAmount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <HeroSection />

      <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        {/* Time Remaining Badge (Floating) */}
        {timeRemaining && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-black/80 backdrop-blur-md text-white px-4 py-2 rounded-full shadow-2xl border border-white/10"
          >
            <Clock size={16} className="text-primary-400" />
            <span className="text-xs font-bold">
              Order within: <strong className="text-primary-400">{timeRemaining}</strong>
            </span>
          </motion.div>
        )}

        {/* Search Bar - Wrapped in ScrollReveal */}
        <ScrollReveal width="100%" y={30}>
          <div className="relative mb-6 max-w-md mx-auto">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl leading-5 bg-white dark:bg-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition duration-150 ease-in-out sm:text-sm shadow-sm hover:shadow-md"
              placeholder="Search for food..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </ScrollReveal>

        {/* Sticky Category Filter */}
        <div className="sticky top-[70px] z-30 -mx-3 sm:-mx-4 px-3 sm:px-4 py-2 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 mb-6 sm:mb-10 transition-all duration-300">
          <ScrollReveal width="100%" y={20} delay={0.2}>
            <div className="flex flex-nowrap sm:flex-wrap gap-2 sm:gap-3 justify-start sm:justify-center overflow-x-auto pb-2 sm:pb-0 px-1 scrollbar-hide">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id === 'all' ? undefined : cat.id)}
                  className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-full font-bold text-sm sm:text-base transition-all duration-300 border whitespace-nowrap ${(cat.id === 'all' && !selectedCategory) || selectedCategory === cat.id
                    ? 'bg-primary-600 text-white border-primary-600 shadow-md transform scale-105'
                    : 'bg-transparent text-gray-600 dark:text-gray-300 border-transparent hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </ScrollReveal>
        </div>

        {/* Redirect to shop closed page if closed */}
        {shopClosed && typeof window !== 'undefined' && router.push('/shop-closed')}

        {/* Menu Items */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <ScrollReveal width="100%">
            <div
              className="bg-white dark:bg-gray-800 rounded-3xl p-8 sm:p-12 md:p-16 text-center shadow-xl border-2 border-gray-200 dark:border-gray-700"
            >
              <div className="flex justify-center mb-4">
                <UtensilsCrossed size={56} className="text-gray-400" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">{t('noItems')}</h3>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                {searchQuery ? 'No items match your search.' : 'Check back later for delicious meals!'}
              </p>
            </div>
          </ScrollReveal>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 min-h-[50vh]">
            {filteredItems.map((item, index) => (
              <ScrollReveal key={item.id || item._id} width="100%" delay={index % 3 * 0.1}>
                <MenuCard
                  item={item}
                  index={index}
                  onAdd={handleAddToCart}
                />
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-gray-900 to-gray-800 dark:from-black dark:to-gray-900 text-white py-8 sm:py-10 mt-12 sm:mt-16 border-t-4 border-primary-500">
        <div className="container mx-auto px-3 sm:px-4 text-center">
          <div className="flex flex-col items-center justify-center mb-4">
            <div className="w-48 mb-4">
              <img src="/logo.png" alt="Gharcha Swad" className="w-full h-auto object-contain" />
            </div>
          </div>
          <p className="text-sm sm:text-base text-gray-300 mb-6">{t('tagline')}</p>



          <div className="flex justify-center gap-6 mb-6 text-sm text-gray-400">
            <a href="/contact" className="hover:text-primary-400 transition">Contact Us</a>
            <a href="/terms" className="hover:text-primary-400 transition">Terms of Service</a>
            <a href="/privacy" className="hover:text-primary-400 transition">Privacy Policy</a>
          </div>

          <p className="text-xs sm:text-sm text-gray-500 mb-2">
            &copy; {new Date().getFullYear()} Gharcha Swad. Made with love for food lovers.
          </p>
          <p className="text-[10px] sm:text-xs text-gray-400 opacity-60 hover:opacity-100 transition-opacity">
            Developed by <a href="https://harshadnikam.me/" target="_blank" rel="noopener noreferrer" className="hover:text-primary-400">Harshad Nikam</a>
          </p>
        </div>
      </footer>

      <CookieBanner />

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => { setShowLoginModal(false); setPendingItem(null); }}
        onSuccess={handleLoginSuccess}
      />
    </div >
  );
}
