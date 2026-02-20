import { SEO } from '@/components/SEO';
import { motion } from 'framer-motion';
import { ArrowLeft, Mail, MapPin, Phone, Clock } from 'lucide-react';
import { useRouter } from 'next/router';

export default function Contact() {
  const router = useRouter();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <SEO title="Contact Us - Gharcha Swad" description="Get in touch with Gharcha Swad for authentic Marathi food." />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 mb-8 text-primary-600 hover:text-primary-700 transition font-medium"
        >
          <ArrowLeft size={20} /> Back to Home
        </button>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-2 gap-8"
        >
          {/* Header & Info */}
          <motion.div variants={itemVariants} className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold text-primary-600 mb-2">Get in Touch</h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Have a question or craving something special? We'd love to hear from you!
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="bg-primary-100 p-3 rounded-full text-primary-600">
                  <MapPin size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-1">Visit Us</h3>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                    02, Raunak City, Khadakpada,<br />
                    Kalyan, Maharashtra 421301
                  </p>
                  <a
                    href="https://maps.app.goo.gl/3tsvE1byFdzPaqKDA"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-500 hover:text-primary-600 text-sm font-semibold mt-2 inline-block"
                  >
                    View on Google Maps →
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="bg-primary-100 p-3 rounded-full text-primary-600">
                  <Mail size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-1">Email Us</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-2">
                    For orders and general inquiries
                  </p>
                  <a
                    href="mailto:contact.gharchaswad@gmail.com"
                    className="text-primary-600 font-medium hover:underline"
                  >
                    contact.gharchaswad@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="bg-primary-100 p-3 rounded-full text-primary-600">
                  <Clock size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg mb-1">Open Hours</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    Monday - Sunday<br />
                    10:00 AM - 10:00 PM
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Map / Image Placeholder */}
          <motion.div variants={itemVariants} className="h-full min-h-[400px] bg-white dark:bg-gray-800 rounded-3xl shadow-lg border-2 border-white dark:border-gray-700 overflow-hidden relative group">
            <iframe
              src="https://maps.google.com/maps?q=Gharcha%20Swad%2C%2002%2C%20Raunak%20City%2C%20Khadakpada%2C%20Kalyan&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 grayscale hover:grayscale-0 transition-all duration-700"
            ></iframe>

            <div className="absolute inset-0 flex items-center justify-center bg-black/5 pointer-events-none">
            </div>
            <a
              href="https://maps.app.goo.gl/3tsvE1byFdzPaqKDA"
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-white text-gray-900 px-6 py-3 rounded-full shadow-xl font-bold hover:scale-105 transition active:scale-95 flex items-center gap-2"
            >
              <MapPin size={18} className="text-primary-600" />
              Open in Maps
            </a>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
