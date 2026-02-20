// path: /src/hooks/useLanguage.ts
import { useState, useEffect } from 'react';

/**
 * Language Detection Hook
 * Detects browser language and provides translations
 */

export type Language = 'en' | 'mr';

interface Translations {
  [key: string]: {
    en: string;
    mr: string;
  };
}

const translations: Translations = {
  // Header
  appName: { en: 'Gharcha Swad', mr: 'घरचा स्वाद' },
  tagline: { en: 'Authentic Marathi Kitchen', mr: 'खरा महाराष्ट्रीयण स्वाद' },

  // Menu
  todaysMenu: { en: "Today's Menu", mr: 'आजचे खाद्यपदार्थ' },
  freshFood: { en: 'Fresh home-cooked Marathi dishes', mr: 'ताजे घरगुती महाराष्ट्रीयण पदार्थ' },
  menuValidFor: { en: 'Menu valid for', mr: 'मेनू वैध आहे' },

  // Categories
  all: { en: 'All', mr: 'सर्व' },
  Thali: { en: 'Thalis', mr: 'थाळी' },
  special: { en: 'Special', mr: 'स्पेशल' },
  dinner: { en: 'Dinner', mr: 'जेवण' },
  snack: { en: 'Snacks', mr: 'चहा-नाश्ता' },
  beverage: { en: 'Beverages', mr: 'पेय' },

  // Cart
  myCart: { en: 'My Cart', mr: 'माझी कार्ट' },
  cart: { en: 'Cart', mr: 'कार्ट' },
  items: { en: 'items', mr: 'आयटम' },
  cartEmpty: { en: 'Your cart is empty', mr: 'कार्ट रिकामा आहे' },
  viewMenu: { en: 'View Menu', mr: 'मेनू पहा' },
  addToCart: { en: 'Add to Cart', mr: 'कार्टमध्ये टाका' },
  remove: { en: 'Remove', mr: 'हटवा' },
  clearCart: { en: 'Clear Cart', mr: 'कार्ट रिकामा करा' },

  // Checkout
  checkout: { en: 'Checkout', mr: 'चेकआउट' },
  orderSummary: { en: 'Order Summary', mr: 'ऑर्डर सारांश' },
  delivery: { en: 'Delivery', mr: 'डिलिव्हरी' },
  free: { en: 'FREE', mr: 'मोफत' },
  total: { en: 'Total', mr: 'एकूण' },
  placeOrder: { en: 'Place Order', mr: 'ऑर्डर द्या' },
  cancel: { en: 'Cancel', mr: 'रद्द करा' },

  // Order
  orderConfirmed: { en: 'Order Confirmed!', mr: 'ऑर्डर प्राप्त झाली!' },
  orderPlaced: { en: 'Order placed successfully', mr: 'ऑर्डर यशस्वी' },
  orderId: { en: 'Order ID', mr: 'ऑर्डर आयडी' },
  orderItems: { en: 'Order Items', mr: 'ऑर्डर आयटम' },

  // Admin
  adminDashboard: { en: 'Admin Dashboard', mr: 'अॅडमिन डॅशबोर्ड' },
  manageMenu: { en: 'Manage Menu', mr: 'मेनू व्यवस्थापित करा' },
  orders: { en: 'Orders', mr: 'ऑर्डर्स' },
  addDish: { en: 'Add Dish', mr: 'वाणगी जोडा' },
  currentMenu: { en: 'Current Menu', mr: 'सध्याचा मेनू' },

  // Common
  loading: { en: 'Loading...', mr: 'लोड करत आहे...' },
  noItems: { en: 'No items available', mr: 'आयटम उपलब्ध नाहीत' },
  name: { en: 'Name', mr: 'नाव' },
  price: { en: 'Price', mr: 'किंमत' },
  category: { en: 'Category', mr: 'वर्ग' },
  image: { en: 'Image', mr: 'फोटो' },
  notes: { en: 'Notes', mr: 'टिप्पणी' },
  phone: { en: 'Phone Number', mr: 'फोन नंबर' },
  address: { en: 'Delivery Address', mr: 'पत्ता' },
};

export function useLanguage() {
  // Always English
  const language: Language = 'en';

  const t = (key: string): string => {
    return translations[key]?.en || key;
  };

  // No-op for compatibility
  const setLanguage = (lang: Language) => { };

  return { language, t, setLanguage };
}
