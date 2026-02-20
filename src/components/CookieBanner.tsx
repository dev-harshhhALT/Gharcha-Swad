import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie } from 'lucide-react';

export const CookieBanner = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      // Small delay for better UX
      setTimeout(() => setShow(true), 2000);
    }
  }, []);

  const accept = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-md z-[60] bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 mx-auto sm:mx-0"
        >
          <div className="flex gap-4">
            <div className="shrink-0 bg-primary-100 dark:bg-primary-900/30 p-2.5 rounded-full h-fit">
              <Cookie className="text-primary-600 dark:text-primary-400" size={24} />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-1">We use cookies 🍪</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                We use cookies to improve your experience and deliver personalized content. By using our site, you agree to our use of cookies.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={accept}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition flex-1"
                >
                  Accept
                </button>
                <button
                  onClick={() => setShow(false)}
                  className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg text-sm font-semibold transition"
                >
                  Decline
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
