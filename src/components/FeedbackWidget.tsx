import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquarePlus, X, Send, AlertTriangle, Lightbulb, MessageCircle } from 'lucide-react';
import { useToast } from '@/components/Toast';

export function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [type, setType] = useState<'bug' | 'suggestion' | 'other'>('bug');
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) {
      showToast('Please enter a message', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          type,
          message,
          name,
          contact,
          appVersion: typeof window !== 'undefined' ? navigator.userAgent : 'unknown'
        })
      });

      const data = await res.json();

      if (data.success) {
        showToast('Thank you for your feedback!', 'success');
        setIsOpen(false);
        setMessage('');
        setType('bug');
      } else {
        showToast(data.error || 'Failed to submit feedback. Try again.', 'error');
      }
    } catch (err) {
      console.error('Feedback submit error', err);
      showToast('Something went wrong. Try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-24 right-4 sm:bottom-6 sm:right-6 md:right-8 bg-gradient-to-r from-primary-500 to-primary-600 text-white p-3 sm:p-4 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 z-40 flex items-center justify-center border-2 border-primary-400 ${isOpen ? 'opacity-0 scale-50 pointer-events-none' : 'opacity-100 scale-100'}`}
        aria-label="Report Bug or Feedback"
      >
        <MessageSquarePlus size={24} className="sm:w-7 sm:h-7" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 md:right-8 w-full sm:w-96 bg-white dark:bg-gray-800 sm:rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[85vh] border-t-2 sm:border-2 border-primary-500"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-5 py-4 flex items-center justify-between z-10 text-white">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <MessageSquarePlus size={20} />
                Send Feedback
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/20 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 overflow-y-auto flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">
                Spotted a bug? Have a suggestion? We'd love to hear from you!
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Type Selection */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setType('bug')}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all ${type === 'bug'
                        ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                        : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                  >
                    <AlertTriangle size={20} className="mb-1" />
                    <span className="text-xs font-semibold">Bug</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('suggestion')}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all ${type === 'suggestion'
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                        : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                  >
                    <Lightbulb size={20} className="mb-1" />
                    <span className="text-xs font-semibold">Idea</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('other')}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all ${type === 'other'
                        ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                        : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                  >
                    <MessageCircle size={20} className="mb-1" />
                    <span className="text-xs font-semibold">Other</span>
                  </button>
                </div>

                {/* Message */}
                <div>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    rows={4}
                    className="w-full px-3 py-3 border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none text-sm"
                    placeholder={type === 'bug' ? "What went wrong?" : type === 'suggestion' ? "How can we improve?" : "Tell us your thoughts..."}
                  />
                </div>

                {/* Optional Contact fields info */}
                <div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2.5 border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm mb-3"
                    placeholder="Name (Optional)"
                  />
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="w-full px-3 py-2.5 border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm"
                    placeholder="Email or Phone (Optional)"
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg disabled:opacity-70 transition-all border-2 border-primary-600"
                >
                  {isSubmitting ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  ) : (
                    <>
                      <Send size={18} />
                      Send Feedback
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop for mobile */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 sm:hidden"
        />
      )}
    </>
  );
}
