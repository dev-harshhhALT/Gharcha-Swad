import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { Clock, Phone, MapPin, ArrowRight, Instagram } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { ThemeToggle } from '@/components/ThemeToggle';
import Link from 'next/link';

export default function ShopClosed() {
  const router = useRouter();
  const [nextOpen, setNextOpen] = useState<string | null>(null);

  useEffect(() => {
    // Optional: Check if shop is actually open and redirect to home if so
    fetch('/api/admin/shop-status')
      .then(res => res.json())
      .then(data => {
        if (data.isOpen) {
          router.push('/');
        }
      })
      .catch(() => { });
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-white dark:bg-gray-950 flex flex-col items-center justify-center p-6">
      <SEO title="We're Closed | Gharcha Swad" />

      {/* Background Decor */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-primary-50 to-transparent dark:from-primary-950/20 dark:to-transparent opacity-50 pointer-events-none" />
      <div className="absolute -top-20 -right-20 w-96 h-96 bg-orange-200/20 dark:bg-orange-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -left-20 w-72 h-72 bg-primary-200/20 dark:bg-primary-900/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header for Theme Toggle */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 max-w-lg w-full text-center"
      >
        {/* Animated Icon */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-24 h-24 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-red-100/50 dark:shadow-none rotate-[-6deg]"
        >
          <Clock size={48} className="text-red-500 dark:text-red-400" />
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 dark:text-white mb-4 leading-tight">
            Sorry, We're <span className="text-red-500 dark:text-red-400">Closed</span> Used
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-md mx-auto leading-relaxed">
            Our kitchen is currently resting 😴. We'll be back soon with fresh, delicious authentic homemade food.
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-lg mb-8"
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4 text-left p-3 rounded-xl hover:bg-white dark:hover:bg-gray-800 transition-colors">
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                <Clock size={20} />
              </div>
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Ordering Hours</div>
                <div className="font-bold text-gray-900 dark:text-white">10:00 AM - 10:00 PM</div>
              </div>
            </div>

            <a href="tel:+919876543210" className="flex items-center gap-4 text-left p-3 rounded-xl hover:bg-white dark:hover:bg-gray-800 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                <Phone size={20} />
              </div>
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Call for Advance Orders</div>
                <div className="font-bold text-gray-900 dark:text-white">+91 93246 39712</div>
              </div>
              <ArrowRight size={16} className="ml-auto text-gray-300 group-hover:text-blue-500 transition-colors" />
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <button
            onClick={() => router.reload()}
            className="px-8 py-3.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
          >
            Check Availability Now
          </button>
        </motion.div>
      </motion.div>

      <div className="absolute bottom-6 text-center text-sm text-gray-400">
        Gharcha Swad &copy; {new Date().getFullYear()}
      </div>
    </div>
  );
}
