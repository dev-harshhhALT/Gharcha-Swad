import { SEO } from '@/components/SEO';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/router';

export default function PrivacyPolicy() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <SEO title="Privacy Policy - Gharcha Swad" />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 mb-6 text-primary-600 hover:text-primary-700 transition"
        >
          <ArrowLeft size={20} /> Back
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm space-y-6"
        >
          <h1 className="text-3xl font-bold mb-8 text-primary-600">Privacy Policy</h1>
          <p className="text-sm text-gray-500">Last updated: February 13, 2026</p>

          <section>
            <h2 className="text-xl font-semibold mb-3">1. Information We Collect</h2>
            <p className="mb-2">We collect information to provide better services to all our users. This includes:</p>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>Personal information such as your name, phone number, and address when you place an order.</li>
              <li>Order history and preferences to personalize your experience.</li>
              <li>Device information and usage data to improve our app performance.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">2. How We Use Information</h2>
            <p>We use the information we collect to operate, maintain, and improve our services, such as processing your orders, communicating with you, and personalizing content.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">3. Information Sharing</h2>
            <p>We do not share your personal information with companies, organizations, or individuals outside of Gharcha Swad except in the following cases: with your consent, for external processing (like delivery partners), or for legal reasons.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4. Data Security</h2>
            <p>We work hard to protect your data from unauthorized access, alteration, disclosure, or destruction. We use encryption and secure storage to safeguard your information.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">5. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy, please contact us.</p>
          </section>
        </motion.div>
      </main>
    </div>
  );
}
