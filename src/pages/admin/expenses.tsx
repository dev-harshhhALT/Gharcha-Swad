import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingDown, Calendar, Plus, Trash2, Edit2, DollarSign,
  ShoppingBag, FileText, Briefcase, Zap, Search, ArrowLeft
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useToast } from '@/components/Toast';
import { Modal } from '@/components/Modal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface Expense {
  _id: string;
  title: string;
  amount: number;
  category: 'inventory' | 'bill' | 'salary' | 'other';
  date: string;
  notes?: string;
  paymentMethod: string;
}

const categoryIcons: Record<string, any> = {
  inventory: ShoppingBag,
  bill: FileText,
  salary: Briefcase,
  other: Zap
};

const categoryColors: Record<string, string> = {
  inventory: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  bill: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  salary: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  other: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

export default function AdminExpenses() {
  const router = useRouter();
  const { showToast, showConfirm } = useToast();
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('other');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin/login');
      return;
    }
    fetchExpenses();
  }, []);

  async function fetchExpenses() {
    try {
      setLoading(true);
      // Construct query
      const params = new URLSearchParams();
      if (filterCategory !== 'all') params.append('category', filterCategory);

      const res = await fetch(`${API_URL}/api/expenses?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setExpenses(data.data);
        setTotalAmount(data.totalAmount);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      showToast('Failed to load expenses', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Refetch when filter changes
  useEffect(() => {
    fetchExpenses();
  }, [filterCategory]);

  function handleAddNew() {
    setEditingId(null);
    resetForm();
    setIsModalOpen(true);
  }

  function handleEdit(expense: Expense) {
    setEditingId(expense._id);
    setTitle(expense.title);
    setAmount(expense.amount.toString());
    setCategory(expense.category);
    setDate(new Date(expense.date).toISOString().split('T')[0]);
    setNotes(expense.notes || '');
    setPaymentMethod(expense.paymentMethod);
    setIsModalOpen(true);
  }

  function resetForm() {
    setTitle('');
    setAmount('');
    setCategory('other');
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setPaymentMethod('Cash');
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const url = editingId
        ? `${API_URL}/api/expenses/${editingId}`
        : `${API_URL}/api/expenses`;

      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          amount: parseFloat(amount),
          category,
          date,
          notes,
          paymentMethod
        }),
      });

      if (response.ok) {
        showToast(editingId ? 'Expense updated' : 'Expense added', 'success');
        setIsModalOpen(false);
        fetchExpenses();
      } else {
        showToast('Failed to save expense', 'error');
      }
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const confirm = await showConfirm({
      title: 'Delete Expense',
      message: 'Are you sure you want to remove this record?',
      type: 'danger',
      confirmText: 'Delete'
    });

    if (!confirm) return;

    try {
      const res = await fetch(`${API_URL}/api/expenses/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Expense deleted', 'success');
        fetchExpenses(); // Refresh list & totals
      }
    } catch (error) {
      showToast('Failed to delete', 'error');
    }
  }

  // Filter client-side for search query
  const filteredList = expenses.filter(ex =>
    ex.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ex.notes?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <header className="mb-8">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="mb-4 text-sm font-bold text-gray-500 hover:text-primary-600 flex items-center gap-1 transition-colors"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <TrendingDown className="text-red-500" />
                Expenses
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                Track shop costs, bills, and inventory
              </p>
            </div>

            <div className="flex items-center gap-4">
              <ThemeToggle />
              <button
                onClick={handleAddNew}
                className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-500/20 transition-all flex items-center gap-2"
              >
                <Plus size={20} />
                Add Expense
              </button>
            </div>
          </div>
        </header>

        {/* Stats Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-bl-full -mr-8 -mt-8" />
            <h3 className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Total Expenses</h3>
            <div className="flex items-baseline gap-1">
              <span className="text-gray-400 text-lg font-bold">₹</span>
              <span className="text-4xl font-display font-bold text-gray-900 dark:text-white">
                {totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="text-xs text-gray-400 mt-2">All time records</div>
          </div>

          {/* Can add more stats here later like "This Month" etc by filtering on backend */}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border-none rounded-xl shadow-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 transition-all font-medium"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
            {['all', 'inventory', 'bill', 'salary', 'other'].map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-4 py-2 rounded-xl font-bold text-sm capitalize whitespace-nowrap transition-all ${filterCategory === cat
                    ? 'bg-gray-900 dark:bg-white text-white dark:text-black shadow-lg'
                    : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Expenses List */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading records...</div>
        ) : filteredList.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <DollarSign size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No expenses found</h3>
            <p className="text-gray-500">Add a new record to start tracking.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredList.map((item) => {
              const Icon = categoryIcons[item.category] || Zap;
              const colorClass = categoryColors[item.category] || categoryColors.other;

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={item._id}
                  className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-primary-200 transition-colors"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${colorClass}`}>
                    <Icon size={20} />
                  </div>

                  <div className="flex-1">
                    <h4 className="font-bold text-lg text-gray-900 dark:text-white">{item.title}</h4>
                    <div className="flex flex-wrap gap-3 text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        {new Date(item.date).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </div>
                      <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-md capitalize">
                        {item.paymentMethod}
                      </span>
                      {item.notes && (
                        <span className="truncate max-w-[200px]">"{item.notes}"</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-6 justify-between sm:justify-end border-t sm:border-t-0 pt-4 sm:pt-0 mt-2 sm:mt-0 border-gray-100 dark:border-gray-700">
                    <div className="text-right">
                      <div className="text-xl font-bold font-display text-gray-900 dark:text-white">
                        ₹{item.amount.toLocaleString()}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Expense' : 'Add New Expense'}
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-red-500 dark:bg-gray-800 dark:text-white transition-all font-medium"
                placeholder="e.g., Milk 50L"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-red-500 dark:bg-gray-800 dark:text-white transition-all font-medium"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-red-500 dark:bg-gray-800 dark:text-white transition-all font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-red-500 dark:bg-gray-800 dark:text-white transition-all font-medium"
                >
                  <option value="inventory">Inventory (Raw Material)</option>
                  <option value="bill">Bills (Light/Water)</option>
                  <option value="salary">Salary</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-red-500 dark:bg-gray-800 dark:text-white transition-all font-medium"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-red-500 dark:bg-gray-800 dark:text-white transition-all font-medium resize-none"
                placeholder="Additional details..."
              />
            </div>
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
              disabled={saving}
              className="flex-[2] py-3.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold hover:shadow-lg disabled:opacity-50 transition-all"
            >
              {saving ? 'Saving...' : editingId ? 'Update Expense' : 'Save Expense'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
