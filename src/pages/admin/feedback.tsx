import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Check, X, Filter, Trash2, ArrowRight } from 'lucide-react';
import { useToast } from '@/components/Toast';

export interface FeedbackItem {
  _id: string;
  type: string;
  message: string;
  name?: string;
  contact?: string;
  status: string;
  appVersion?: string;
  createdAt: string;
}

export default function AdminFeedback() {
  const router = useRouter();
  const { showToast } = useToast();
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'new' | 'reviewed' | 'resolved' | 'ignored'>('all');

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin/login');
      return;
    }
    fetchFeedbacks();
  }, [filter]);

  const getAdminAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return {
      'Authorization': `Bearer ${token}`
    };
  };

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/feedback?status=${filter}`, {
        headers: getAdminAuthHeaders(),
      });
      const data = await res.json();

      if (data.success) {
        setFeedbacks(data.data);
      } else {
        showToast('Failed to fetch feedback', 'error');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      showToast('Error connecting to server', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeaders()
        },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        showToast(`Marked as ${status}`, 'success');
        fetchFeedbacks(); // Refresh the list
      } else {
        showToast('Failed to update status', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Action failed', 'error');
    }
  };

  const deleteFeedback = async (id: string) => {
    if (!confirm('Are you sure you want to delete this feedback?')) return;

    try {
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: 'DELETE',
        headers: getAdminAuthHeaders()
      });

      if (res.ok) {
        showToast('Deleted successfully', 'success');
        setFeedbacks(feedbacks.filter(f => f._id !== id));
      } else {
        showToast('Delete failed', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Delete failed', 'error');
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'bug': return 'bg-red-100 text-red-700 border-red-200';
      case 'suggestion': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new': return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-bold uppercase tracking-wider">New</span>;
      case 'reviewed': return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-bold uppercase tracking-wider">Reviewed</span>;
      case 'resolved': return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-bold uppercase tracking-wider">Resolved</span>;
      case 'ignored': return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-bold uppercase tracking-wider">Ignored</span>;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar (simplified for this view) */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col h-screen sticky top-0">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary-500">
              <img src="/logo-circle.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="font-display font-bold text-xl text-gray-900">Admin</h1>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => router.push('/admin/dashboard')} className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-primary-50 hover:text-primary-600 rounded-xl transition">
            <ArrowRight size={20} className="rotate-180" />
            <span className="font-medium">Back to Dashboard</span>
          </button>
          <div className="px-4 pt-4 pb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Filters</div>
          {['all', 'new', 'reviewed', 'resolved', 'ignored'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition-colors ${filter === f ? 'bg-primary-50 text-primary-600 font-semibold' : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              <span className="capitalize">{f}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 flex items-center gap-3">
              <MessageSquare className="text-primary-500" size={32} />
              Feedback & Reports
            </h2>
            <p className="text-gray-500 mt-1">Review user feedback, bug reports, and suggestions.</p>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
              <option value="ignored">Ignored</option>
            </select>
          </div>
        </header>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
          </div>
        ) : feedbacks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 flex flex-col items-center justify-center">
            <MessageSquare size={48} className="text-gray-300 mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No feedback found</h3>
            <p>You're all caught up! Great job.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            <AnimatePresence>
              {feedbacks.map((item) => (
                <motion.div
                  key={item._id as string}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row gap-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-md border ${getTypeColor(item.type)}`}>
                        {item.type}
                      </span>
                      {getStatusBadge(item.status)}
                      <span className="text-xs text-gray-400">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-gray-800 text-sm mb-4 whitespace-pre-wrap">{item.message}</p>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-gray-500 mt-2 bg-gray-50 p-2 rounded-lg">
                      {item.name && <div><strong>Name:</strong> {item.name}</div>}
                      {item.contact && <div><strong>Contact:</strong> {item.contact}</div>}
                      {item.appVersion && <div><strong>Agent:</strong> {item.appVersion.substring(0, 30)}...</div>}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex sm:flex-col items-center justify-end gap-2 border-t sm:border-t-0 sm:border-l border-gray-100 pt-4 sm:pt-0 sm:pl-4 min-w-[120px]">
                    {item.status !== 'resolved' && (
                      <button
                        onClick={() => updateStatus(item._id as string, 'resolved')}
                        className="flex-1 sm:flex-none w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-green-50 hover:bg-green-100 text-green-700 text-sm font-medium rounded-lg transition-colors border border-green-200"
                        title="Mark as Resolved"
                      >
                        <Check size={16} /> <span className="sm:hidden lg:inline">Resolve</span>
                      </button>
                    )}
                    {item.status === 'new' && (
                      <button
                        onClick={() => updateStatus(item._id as string, 'reviewed')}
                        className="flex-1 sm:flex-none w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium rounded-lg transition-colors border border-blue-200"
                        title="Mark as Reviewed"
                      >
                        <Filter size={16} /> <span className="sm:hidden lg:inline">Review</span>
                      </button>
                    )}
                    {item.status !== 'ignored' && (
                      <button
                        onClick={() => updateStatus(item._id as string, 'ignored')}
                        className="flex-1 sm:flex-none w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-600 text-sm font-medium rounded-lg transition-colors border border-gray-200"
                        title="Ignore"
                      >
                        <X size={16} /> <span className="sm:hidden lg:inline">Ignore</span>
                      </button>
                    )}
                    <button
                      onClick={() => deleteFeedback(item._id as string)}
                      className="p-2 sm:mt-auto sm:w-full flex items-center justify-center gap-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                      title="Delete Entry"
                    >
                      <Trash2 size={18} /> <span className="hidden sm:hidden lg:inline text-sm font-medium">Delete</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
