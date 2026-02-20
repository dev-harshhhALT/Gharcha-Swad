import { SEO } from '@/components/SEO';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/router';

export default function TermsOfService() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <SEO title="Terms of Service - Gharcha Swad" />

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
          <h1 className="text-3xl font-bold mb-8 text-primary-600">Terms of Service</h1>
          <p className="text-sm text-gray-500">Last updated: February 13, 2026</p>

          <section>
            <h2 className="text-xl font-semibold mb-3">1. Acceptance of Terms</h2>
            <p>By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">2. Use of Service</h2>
            <p>You agree to use our service for lawful purposes only. You are prohibited from using our site to transmit or store any material that is obscene, threatening, or otherwise unlawful.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">3. Ordering and Payment</h2>
            <p>All orders are subject to availability. Prices and availability of items are subject to change without notice. We reserve the right to refuse service to anyone.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">4. Limitation of Liability</h2>
            <p>Gharcha Swad shall not be liable for any direct, indirect, incidental, special, or consequential damages resulting from the use or inability to use the service.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-3">5. Changes to Terms</h2>
            <p>We reserve the right to modify these terms at any time. Your continued use of the service after any such changes constitutes your acceptance of the new terms.</p>
          </section>
        </motion.div>
      </main>
    </div>
  );
}
