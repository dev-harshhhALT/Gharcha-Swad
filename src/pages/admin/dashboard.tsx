import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { ChefHat, Package, LogOut, Trash2, Store, Power, Edit2, Search, Plus, X, Image as ImageIcon, DollarSign, BarChart2, MessageSquare } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useToast } from '@/components/Toast';
import { Modal } from '@/components/Modal';

/**
 * Admin Dashboard - Menu Management (Protected)
 * Requires JWT authentication
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

import { MenuItem } from '@/types';

interface MenuStats {
  total: number;
  available: number;
  byCategory: {
    breakfast: number;
    lunch: number;
    dinner: number;
    snack: number;
    beverage: number;
  };
}

interface SystemStats {
  dbStatus: string;
  activeUsers: number;
  totalUsers: number;
  ordersToday: number;
  pendingOrders: number;
  totalRevenue?: number;
  popularItems?: Array<{ _id: string; name: string; count: number }>;
  serverTime: string;
  systemInfo: {
    platform: string;
    nodeVersion: string;
    uptime: number;
    memoryUsage: any;
  };
}

interface AdminUser {
  id: string;
  username: string;
  role: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { showToast, showConfirm } = useToast();
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [stats, setStats] = useState<MenuStats | null>(null);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [shopOpen, setShopOpen] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [closedMessage, setClosedMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'menu' | 'system'>('menu');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [nameEnglish, setNameEnglish] = useState('');
  const [nameMarathi, setNameMarathi] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('none');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageInputMode, setImageInputMode] = useState<'file' | 'url'>('file');

  // New State for Search and Edit
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Simple translation dictionary for common Marathi food items
  const foodTranslations: Record<string, string> = {
    // Breads
    'roti': 'रोटी',
    'chapati': 'चपाती',
    'bhakri': 'भाकरी',
    'poli': 'पोळी',
    'paratha': 'पराठा',
    'naan': 'नान',
    'puri': 'पुरी',
    'bhature': 'भटूरे',

    // Rice dishes
    'rice': 'भात',
    'biryani': 'बिर्याणी',
    'pulao': 'पुलाव',
    'khichdi': 'खिचडी',
    'varan bhat': 'वरण भात',

    // Curries & Vegetables
    'bhaji': 'भाजी',
    'sabzi': 'सब्जी',
    'curry': 'करी',
    'dal': 'डाळ',
    'varan': 'वरण',
    'amti': 'आमटी',
    'usal': 'उसळ',
    'misal': 'मिसळ',
    'matki': 'मटकी',
    'paneer': 'पनीर',
    'aloo': 'आलू',
    'potato': 'बटाटा',
    'tomato': 'टोमॅटो',
    'onion': 'कांदा',
    'capsicum': 'शिमला मिरची',
    'cauliflower': 'फ्लॉवर',
    'cabbage': 'कोबी',
    'peas': 'वाटाणा',
    'beans': 'बीन्स',
    'bhendi': 'भेंडी',
    'okra': 'भेंडी',
    'brinjal': 'वांगी',
    'eggplant': 'वांगी',

    // Snacks
    'vada pav': 'वडा पाव',
    'samosa': 'समोसा',
    'kachori': 'कचोरी',
    'pakoda': 'पकोडा',
    'bhajiya': 'भजिया',
    'chivda': 'चिवडा',
    'poha': 'पोहा',
    'upma': 'उपमा',
    'idli': 'इडली',
    'dosa': 'डोसा',
    'uttapam': 'उत्तपम',

    // Sweets
    'ladoo': 'लाडू',
    'barfi': 'बर्फी',
    'jalebi': 'जलेबी',
    'gulab jamun': 'गुलाब जामुन',
    'rasgulla': 'रसगुल्ला',
    'shrikhand': 'श्रीखंड',
    'basundi': 'बासुंदी',
    'kheer': 'खीर',
    'modak': 'मोदक',
    'puran poli': 'पुरण पोळी',

    // Beverages
    'tea': 'चहा',
    'chai': 'चहा',
    'coffee': 'कॉफी',
    'lassi': 'लस्सी',
    'buttermilk': 'ताक',
    'milk': 'दूध',
    'juice': 'रस',

    // Common combinations
    'poli bhaji': 'पोळी भाजी',
    'dal rice': 'डाळ भात',
    'curd rice': 'दही भात',
    'thali': 'थाळी',
  };

  // Auto-translate function
  function autoTranslate(englishText: string): string {
    const lowerText = englishText.toLowerCase().trim();

    // Check for exact match
    if (foodTranslations[lowerText]) {
      return foodTranslations[lowerText];
    }

    // Check for partial matches (if English name contains known words)
    for (const [eng, mar] of Object.entries(foodTranslations)) {
      if (lowerText.includes(eng)) {
        return mar;
      }
    }

    // If no match found, return empty string
    return '';
  }

  // Handle English name change with auto-translation
  function handleEnglishNameChange(value: string) {
    setNameEnglish(value);

    // Auto-translate if Marathi field is empty
    if (!nameMarathi || nameMarathi === '') {
      const translated = autoTranslate(value);
      if (translated) {
        setNameMarathi(translated);
      }
    }
  }

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const user = localStorage.getItem('adminUser');

    if (!token || !user) {
      router.push('/admin/login');
      return;
    }

    setAuthenticated(true);

    // Safely parse user data
    try {
      setAdminUser(JSON.parse(user));
    } catch (error) {
      console.error('Failed to parse admin user data:', error);
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      router.push('/admin/login');
      return;
    }

    fetchMenu();
    fetchShopStatus();

    const interval = setInterval(fetchMenu, 30000);
    return () => clearInterval(interval);
  }, []);

  async function fetchShopStatus() {
    try {
      const response = await fetch(`${API_URL}/api/admin/shop-status`);
      if (response.ok) {
        const data = await response.json();
        setShopOpen(data.isOpen);
        setClosedMessage(data.closedMessage || '');
      }
    } catch (error) {
      console.error('Failed to fetch shop status:', error);
    }
  }

  async function toggleShopStatus() {
    setToggling(true);
    try {
      const token = localStorage.getItem('adminToken');
      const newStatus = !shopOpen;
      const response = await fetch(`${API_URL}/api/admin/shop-status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          isOpen: newStatus,
          closedMessage: newStatus ? '' : (closedMessage || 'Shop is currently closed.'),
        }),
      });
      if (response.ok) {
        setShopOpen(newStatus);
        showToast(newStatus ? 'Shop is now OPEN!' : 'Shop is now CLOSED!', newStatus ? 'success' : 'warning');
      } else {
        const err = await response.json();
        showToast(`Error: ${err.error}`, 'error');
      }
    } catch (error) {
      console.error('Toggle shop status error:', error);
      showToast('Failed to toggle shop status', 'error');
    } finally {
      setToggling(false);
    }
  }

  async function fetchMenu() {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/menu`);

      if (response.ok) {
        const data = await response.json();
        setMenuItems(data.data);
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch menu:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchSystemStats() {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/api/admin/system-stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSystemStats(data.data);
      } else {
        if (response.status === 401) {
          handleLogout();
        }
      }
    } catch (error) {
      console.error('Failed to fetch system stats:', error);
    }
  }

  useEffect(() => {
    if (activeTab === 'system') {
      fetchSystemStats();
      const interval = setInterval(fetchSystemStats, 10000); // Refresh every 10s
      return () => clearInterval(interval);
    }
  }, [activeTab]);


  // Filter items based on search query
  const filteredItems = menuItems.filter(item => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = (
      item.nameEnglish.toLowerCase().includes(query) ||
      item.nameMarathi.includes(query) ||
      item.category.toLowerCase().includes(query)
    );
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  // Populate form for editing
  function handleEdit(item: MenuItem) {
    setEditingItem(item);
    setNameEnglish(item.nameEnglish);
    setNameMarathi(item.nameMarathi);
    setPrice(item.price.toString());
    setCategory(item.category);
    setDescription(item.description || ''); // Handle optional description
    setImageUrl(item.imageUrl || '');
    setImageInputMode(item.imageUrl ? 'url' : 'file');
    setImageFile(null); // Reset file input
    setIsModalOpen(true);
  }

  function handleAddNew() {
    resetForm();
    setEditingItem(null);
    setIsModalOpen(true);
  }

  // Cancel editing
  function cancelEdit() {
    setEditingItem(null);
    resetForm();
    setIsModalOpen(false);
  }

  function resetForm() {
    setNameEnglish('');
    setNameMarathi('');
    setPrice('');
    setCategory('none');
    setDescription('');
    setImageFile(null);
    setImageUrl('');
    setImageInputMode('file');
  }

  async function handleToggleAvailability(item: MenuItem) {
    if (toggling) return;
    setToggling(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/api/menu/${item.id || item._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          available: !item.available
        }),
      });

      if (response.ok) {
        showToast(`Item is now ${!item.available ? 'Available' : 'Unavailable'}`, 'success');
        fetchMenu();
      } else {
        showToast('Failed to update availability', 'error');
      }
    } catch (error) {
      console.error('Toggle availability error:', error);
      showToast('Error updating status', 'error');
    } finally {
      setToggling(false);
    }
  }

  function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          // Compress: max 800px wide, JPEG at 0.7 quality
          const canvas = document.createElement('canvas');
          const maxW = 800;
          const scale = Math.min(1, maxW / img.width);
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.7));
        };
        img.onerror = reject;
        img.src = reader.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }



  async function handleSaveItem(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);

    try {
      let imageBase64: string | undefined;

      if (imageInputMode === 'file' && imageFile) {
        imageBase64 = await fileToBase64(imageFile);
      }

      const token = localStorage.getItem('adminToken');

      const url = editingItem
        ? `${API_URL}/api/menu/${editingItem.id || editingItem._id}`
        : `${API_URL}/api/menu`;

      const method = editingItem ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          nameEnglish,
          nameMarathi,
          description,
          price: parseFloat(price),
          category,
          imageBase64: imageInputMode === 'file' ? imageBase64 : undefined,
          imageUrl: imageInputMode === 'url' ? imageUrl : '',
          removeImage: (imageInputMode === 'file' && !imageFile && !imageBase64 && editingItem) ? true : undefined,
          isSpecial: category === 'special',
          available: editingItem ? editingItem.available : true,
        }),
      });

      if (response.ok) {
        showToast(editingItem ? 'Item updated successfully!' : 'Item added successfully!', 'success');
        resetForm();
        setEditingItem(null);
        setIsModalOpen(false);
        fetchMenu();
      } else {
        const error = await response.json();
        showToast(`Error: ${error.error}`, 'error');
      }
    } catch (error) {
      console.error('Save item error:', error);
      showToast('Failed to save item', 'error');
    } finally {
      setAdding(false);
    }
  }

  async function handleDeleteItem(id: string) {
    const confirmed = await showConfirm({
      title: 'Delete Item',
      message: 'Are you sure you want to delete this menu item?',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      type: 'danger',
    });
    if (!confirmed) return;

    try {
      const token = localStorage.getItem('adminToken');

      const response = await fetch(`${API_URL}/api/menu/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        showToast('Item deleted', 'success');
        fetchMenu();
      }
    } catch (error) {
      console.error('Delete error:', error);
      showToast('Failed to delete', 'error');
    }
  }

  function handleLogout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    router.push('/admin/login');
  }


  function formatTimeRemaining(ms: number): string {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header with Logout */}
        <header className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 flex items-center justify-center transform rotate-[-6deg] hover:rotate-0 transition-transform">
              <img src="/logo-circle.png" alt="Gharcha Swad Admin" className="w-full h-full object-contain drop-shadow-xl rounded-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-gray-900 dark:text-white leading-tight">
                Admin <span className="text-primary-600 dark:text-primary-400">Dashboard</span>
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Welcome back, {adminUser?.username}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <ThemeToggle />

            <button
              onClick={toggleShopStatus}
              disabled={toggling}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center gap-2 border ${shopOpen
                ? 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800'
                : 'bg-red-100 text-red-700 border-red-200 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800'
                }`}
            >
              <Power size={18} />
              {toggling ? 'Updating...' : shopOpen ? 'Shop Open' : 'Shop Closed'}
            </button>

            <button
              onClick={() => router.push('/admin/orders')}
              className="bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-xl font-bold transition hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 flex items-center gap-2 text-sm shadow-sm"
            >
              <Package size={18} />
              Orders
            </button>

            <button
              onClick={() => router.push('/admin/expenses')}
              className="bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-xl font-bold transition hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 flex items-center gap-2 text-sm shadow-sm"
            >
              <DollarSign size={18} />
              Expenses
            </button>

            <button
              onClick={() => router.push('/admin/analytics')}
              className="bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-xl font-bold transition hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 flex items-center gap-2 text-sm shadow-sm"
            >
              <BarChart2 size={18} />
              Reports
            </button>

            <button
              onClick={() => router.push('/admin/feedback')}
              className="bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-xl font-bold transition hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 flex items-center gap-2 text-sm shadow-sm"
            >
              <MessageSquare size={18} />
              Feedback
            </button>

            <button
              onClick={handleLogout}
              className="bg-gray-900 dark:bg-black text-white px-4 py-2 rounded-xl font-bold transition hover:bg-gray-800 shadow-lg hover:shadow-xl flex items-center gap-2 text-sm"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-8 bg-gray-200/50 dark:bg-gray-800/50 p-1.5 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('menu')}
            className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all ${activeTab === 'menu'
              ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-md'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
          >
            Menu Management
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`px-6 py-2.5 rounded-lg font-bold text-sm transition-all ${activeTab === 'system'
              ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-md'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
          >
            System Health
          </button>
        </div>

        {activeTab === 'system' ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {!systemStats ? (
              <div className="text-center py-12 text-gray-500">Loading system stats...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Stats Cards reused from previous logic but styled better */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />
                  <h3 className="text-gray-500 dark:text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Database Status</h3>
                  <div className="flex items-center gap-3">
                    <span className={`w-3 h-3 rounded-full ${systemStats.dbStatus === 'Connected' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                    <span className="text-2xl font-display font-bold text-gray-900 dark:text-white">{systemStats.dbStatus}</span>
                  </div>
                </div>
                {/* ... More stats cards can be added here following same pattern ... */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                  <h3 className="text-gray-500 dark:text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Active Users</h3>
                  <div className="text-3xl font-display font-bold text-primary-600 dark:text-primary-400">{systemStats.activeUsers}</div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                  <h3 className="text-gray-500 dark:text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Orders Today</h3>
                  <div className="text-3xl font-display font-bold text-orange-600 dark:text-orange-400">{systemStats.ordersToday}</div>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <>
            {/* Menu Stats */}
            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                  <div className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-1">{stats.total}</div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Items</div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                  <div className="text-3xl font-display font-bold text-green-500 mb-1">{stats.available}</div>
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Available</div>
                </div>
                {/* Add cleaner stats visualization here if needed */}
              </div>
            )}

            {/* Menu Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
              <div className="flex flex-1 w-full gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search menu items..."
                    className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border-none rounded-xl shadow-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all font-medium"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-4 py-3 bg-white dark:bg-gray-800 border-none rounded-xl shadow-sm text-gray-700 dark:text-gray-300 font-medium focus:ring-2 focus:ring-primary-500 cursor-pointer"
                >
                  <option value="all">All Categories</option>
                  <option value="Thali">Thali</option>
                  <option value="special">Special</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                  <option value="beverage">Beverage</option>
                </select>
              </div>

              <button
                onClick={handleAddNew}
                className="w-full md:w-auto px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold shadow-lg shadow-primary-600/20 hover:shadow-primary-600/40 transition-all flex items-center justify-center gap-2"
              >
                <Plus size={20} />
                Add New Dish
              </button>
            </div>

            {/* Menu Grid */}
            {loading ? (
              <div className="text-center py-20">
                <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-gray-500">Loading menu...</p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search size={32} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">No items found</h3>
                <p className="text-gray-500">Try adjusting your search or filter</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map((item) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    key={item.id}
                    className={`group bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm hover:shadow-xl transition-all border ${!item.available ? 'border-red-100 dark:border-red-900/30 bg-red-50/50 dark:bg-red-900/10' : 'border-gray-100 dark:border-gray-700'
                      }`}
                  >
                    <div className="flex gap-4">
                      <div className="w-24 h-24 rounded-xl overflow-hidden relative shadow-inner bg-gray-100 dark:bg-gray-700 shrink-0">
                        <img
                          src={item.imageUrl || item.imageBase64 || `/api/menu/${item.id}/image`}
                          alt={item.nameEnglish}
                          className={`w-full h-full object-cover transition-transform group-hover:scale-110 ${!item.available ? 'grayscale' : ''}`}
                          onError={(e) => (e.target as HTMLImageElement).src = '/placeholder.png'}
                        />
                        {!item.available && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[1px]">
                            <Store size={20} className="text-white opacity-80" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 w-full overflow-hidden">
                        <div className="flex justify-between items-start gap-2">
                          <div className="min-w-0 flex-1">
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white truncate">
                              {item.nameEnglish}
                            </h3>
                            <p className="text-primary-600 dark:text-primary-400 text-sm font-medium truncate">
                              {item.nameMarathi}
                            </p>
                          </div>
                          {item.category === 'special' && (
                            <span className="shrink-0 bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200">
                              SPECIAL
                            </span>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <span className="font-display font-bold text-xl text-gray-900 dark:text-white">
                            ₹{item.price}
                          </span>
                          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${item.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                            {item.available ? 'IN STOCK' : 'OUT OF STOCK'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions Overlay / Bar */}
                    <div className="mt-4 flex items-center gap-2 pt-4 border-t border-gray-100 dark:border-gray-700">
                      <button
                        onClick={() => handleToggleAvailability(item)}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors ${item.available
                          ? 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40'
                          : 'bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/40'
                          }`}
                      >
                        <Power size={14} />
                        {item.available ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        onClick={() => handleEdit(item)}
                        className="flex-1 py-2 rounded-lg text-xs font-bold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center gap-2"
                      >
                        <Edit2 size={14} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id || item._id)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 dark:bg-gray-700 dark:hover:bg-red-900/30 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Dish' : 'Add New Dish'}
      >
        <form onSubmit={handleSaveItem} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Name (English)
                </label>
                <input
                  type="text"
                  value={nameEnglish}
                  onChange={(e) => handleEnglishNameChange(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white transition-all font-medium"
                  placeholder="e.g., Masala Dosa"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Name (Marathi)
                </label>
                <input
                  type="text"
                  value={nameMarathi}
                  onChange={(e) => setNameMarathi(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white transition-all font-medium"
                  placeholder="e.g., मसाला डोसा"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white transition-all font-medium appearance-none"
                >
                  <option value="none">Select Category</option>
                  <option value="Thali">Thali</option>
                  <option value="special">Special ⭐</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                  <option value="beverage">Beverage</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Price (₹)
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white transition-all font-medium"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white transition-all font-medium resize-none"
              placeholder="Brief description of the dish..."
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                Dish Image
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setImageInputMode('file')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${imageInputMode === 'file' ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                >
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode('url')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${imageInputMode === 'url' ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                >
                  URL
                </button>
              </div>
            </div>

            {imageInputMode === 'file' ? (
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 overflow-hidden shrink-0">
                  {imageFile ? (
                    <img src={URL.createObjectURL(imageFile)} alt="Preview" className="h-full w-full object-cover" />
                  ) : editingItem?.imageBase64 ? (
                    <img src={editingItem.imageBase64} alt="Current" className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon className="text-gray-400" />
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                />
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 overflow-hidden shrink-0">
                  {imageUrl || (editingItem && editingItem.imageUrl) ? (
                    <img src={imageUrl || editingItem?.imageUrl || ''} alt="Preview" className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.png' }} />
                  ) : (
                    <ImageIcon className="text-gray-400" />
                  )}
                </div>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 dark:bg-gray-800 dark:text-white transition-all font-medium"
                />
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 py-3.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={adding}
              className="flex-[2] py-3.5 bg-gradient-to-r from-primary-600 to-orange-600 text-white rounded-xl font-bold hover:shadow-lg disabled:opacity-50 transition-all"
            >
              {adding ? 'Saving...' : editingItem ? 'Save Changes' : 'Add Dish'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
