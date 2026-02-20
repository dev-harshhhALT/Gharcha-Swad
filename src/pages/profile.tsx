import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { User, MapPin, Save, Plus, Trash2, ArrowLeft, Loader2, LogOut as LogOutIcon } from 'lucide-react';
import { useToast } from '@/components/Toast';
import { isUserAuthenticated, clearUserAuth } from '@/lib/userAuth';
import { ThemeToggle } from '@/components/ThemeToggle';

import { Order } from '@/types';

interface Address {
  _id?: string;
  tag: string;
  address: string;
  isDefault: boolean;
}

interface UserProfile {
  name?: string;
  email?: string;
  phone: string;
  savedAddresses: Address[];
}

export default function Profile() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]); // New state for orders

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [addresses, setAddresses] = useState<Address[]>([]);

  // New address state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newTag, setNewTag] = useState('Home');
  const [newAddress, setNewAddress] = useState('');

  useEffect(() => {
    // Check auth
    // Check auth via API (handled by fetchProfile)
    fetchProfile();
    fetchOrders(); // Fetch orders on mount
  }, []);

  async function fetchOrders() {
    try {
      const res = await fetch('/api/orders/user');
      if (res.ok) {
        const data = await res.json();
        setOrders(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch orders', error);
    }
  }

  async function fetchProfile() {
    try {
      const res = await fetch('/api/user/profile');

      if (res.ok) {
        const data = await res.json();
        setUser(data.data);
        setName(data.data.name || '');
        setEmail(data.data.email || '');
        setAddresses(data.data.savedAddresses || []);
      } else {
        const error = await res.json();
        showToast(error.error || 'Failed to fetch profile', 'error');
        if (res.status === 401) {
          clearUserAuth();
          router.push('/');
        }
      }
    } catch (error) {
      console.error('Fetch profile error:', error);
      showToast('Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          savedAddresses: addresses
        })
      });

      if (res.ok) {
        showToast('Profile updated successfully', 'success');
        fetchProfile(); // Refresh
      } else {
        const error = await res.json();
        showToast(error.error || 'Update failed', 'error');
      }
    } catch (error) {
      console.error('Update profile error:', error);
      showToast('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  }

  function handleAddAddress() {
    if (!newAddress.trim()) {
      showToast('Address is required', 'error');
      return;
    }

    const newAddrObj = {
      tag: newTag,
      address: newAddress,
      isDefault: addresses.length === 0 // Make default if it's the first one
    };

    setAddresses([...addresses, newAddrObj]);
    setNewAddress('');
    setShowAddAddress(false);
    showToast('Address added to list (Save to persist)', 'success');
  }

  function removeAddress(index: number) {
    const newDefaults = [...addresses];
    newDefaults.splice(index, 1);
    setAddresses(newDefaults);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="animate-spin text-primary-500" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Head>
        <title>My Profile | Gharcha Swad</title>
      </Head>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-primary-600 transition"
          >
            <ArrowLeft size={20} />
            Back to Menu
          </button>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => {
                clearUserAuth();
                fetch('/api/auth/logout', { method: 'POST' }).finally(() => router.push('/'));
              }}
              className="text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-900/40 transition"
              title="Logout"
            >
              <LogOutIcon size={20} />
            </button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden"
        >
          <div className="bg-primary-600 p-6 text-white">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <User size={28} />
              My Profile
            </h1>
            <p className="text-primary-100">{user?.phone}</p>
          </div>

          <div className="p-6">
            <form onSubmit={handleUpdateProfile}>
              {/* Personal Info */}
              <div className="space-y-4 mb-8">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 border-b pb-2">
                  Personal Details
                </h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full px-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                  />
                </div>
              </div>

              {/* Saved Addresses */}
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between border-b pb-2">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                    Saved Addresses
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddAddress(!showAddAddress)}
                    className="text-sm text-primary-600 font-medium flex items-center gap-1 hover:text-primary-700"
                  >
                    <Plus size={16} /> Add New
                  </button>
                </div>

                {/* Add Address Form */}
                {showAddAddress && (
                  <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      <select
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        className="col-span-1 px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-sm"
                      >
                        <option value="Home">Home</option>
                        <option value="Work">Work</option>
                        <option value="Other">Other</option>
                      </select>
                      <input
                        type="text"
                        value={newAddress}
                        onChange={(e) => setNewAddress(e.target.value)}
                        placeholder="Flat No, Building, Area..."
                        className="col-span-2 px-3 py-2 border rounded-lg bg-white dark:bg-gray-700 text-sm outline-none focus:ring-1 focus:ring-primary-500"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddAddress(false)}
                        className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-200 rounded"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleAddAddress}
                        className="px-3 py-1 text-sm bg-primary-600 text-white rounded hover:bg-primary-700"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}

                {/* Address List */}
                <div className="space-y-3">
                  {addresses.length === 0 ? (
                    <p className="text-gray-500 text-sm italic">No saved addresses.</p>
                  ) : (
                    addresses.map((addr, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg border border-gray-100 dark:border-gray-700 group">
                        <MapPin size={18} className="text-gray-400 mt-1 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-800 dark:text-gray-200 text-sm">{addr.tag}</span>
                            {addr.isDefault && (
                              <span className="text-[10px] bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded-full">Default</span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{addr.address}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAddress(idx)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-red-500 hover:bg-red-50 rounded transition"
                          title="Remove Address"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 rounded-xl shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mb-8"
              >
                {saving ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    Save Changes
                  </>
                )}
              </button>

            </form>

            {/* Order History */}
            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 border-b pb-2 mb-4">
                Order History
              </h2>
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <p className="text-gray-500 text-sm italic text-center py-4">No past orders found.</p>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order._id}
                      onClick={() => router.push(`/order/${order._id}`)}
                      className="bg-gray-50 dark:bg-gray-700/30 border border-gray-100 dark:border-gray-700 rounded-xl p-4 hover:shadow-md transition cursor-pointer"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className={`inline-block px-2 py-0.5 rounded textxs font-bold capitalize mb-1
                            ${order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                              order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                'bg-blue-100 text-blue-700'}`}>
                            {order.status}
                          </span>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(order.createdAt).toLocaleDateString()} • {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        <p className="font-bold text-gray-800 dark:text-gray-100">₹{order.totalAmount}</p>
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-300 line-clamp-1">
                        {order.items.map(i => `${i.quantity}x ${i.nameMarathi}`).join(', ')}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
