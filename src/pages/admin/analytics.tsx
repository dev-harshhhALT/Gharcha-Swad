import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import {
  BarChart2, Calendar, ArrowLeft, TrendingUp, TrendingDown,
  DollarSign, Activity, ChevronDown
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface DailyData {
  date: string;
  revenue: number;
  expense: number;
  profit: number;
}

interface AnalyticsTotals {
  revenue: number;
  expense: number;
  profit: number;
  margin: string;
}

export default function AdminAnalytics() {
  const router = useRouter();
  const [data, setData] = useState<DailyData[]>([]);
  const [totals, setTotals] = useState<AnalyticsTotals | null>(null);
  const [loading, setLoading] = useState(true);

  // Date State
  const [dateRange, setDateRange] = useState('7d'); // 7d, 30d, thisMonth
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin/login');
      return;
    }
    fetchAnalytics();
  }, [dateRange]);

  function getDatesForRange(range: string) {
    const end = new Date();
    const start = new Date();

    if (range === '7d') {
      start.setDate(end.getDate() - 7);
    } else if (range === '30d') {
      start.setDate(end.getDate() - 30);
    } else if (range === 'thisMonth') {
      start.setDate(1); // 1st of current month
    } else if (range === 'lastMonth') {
      start.setMonth(start.getMonth() - 1);
      start.setDate(1);
      end.setDate(0); // Last day of prev month
    }

    return {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    };
  }

  async function fetchAnalytics() {
    try {
      setLoading(true);

      let dates;
      if (dateRange === 'custom') {
        if (!customStart || !customEnd) return; // Wait for input
        dates = { startDate: customStart, endDate: customEnd };
      } else {
        dates = getDatesForRange(dateRange);
      }

      const params = new URLSearchParams({
        startDate: dates.startDate,
        endDate: dates.endDate,
        period: 'daily'
      });

      const res = await fetch(`${API_URL}/api/admin/analytics?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
        setTotals(json.totals);
      }
    } catch (error) {
      console.error('Fetch analytics error:', error);
    } finally {
      setLoading(false);
    }
  }

  // Calculate Chart Heights
  const maxVal = Math.max(...data.map(d => Math.max(d.revenue, d.expense)), 100);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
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
                <BarChart2 className="text-primary-600" />
                Analytics & Reports
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                Profit, Revenue, and Expense breakdown
              </p>
            </div>

            <div className="flex items-center gap-4">
              <ThemeToggle />
              <div className="relative">
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-800 border-none px-6 py-3 pr-10 rounded-xl font-bold text-sm shadow-sm focus:ring-2 focus:ring-primary-500 cursor-pointer text-gray-700 dark:text-gray-200"
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="thisMonth">This Month</option>
                  <option value="lastMonth">Last Month</option>
                  {/* Custom range logic requires more UI, keeping simplified for now */}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
              </div>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="text-center py-24">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Calculating numbers...</p>
          </div>
        ) : !totals ? (
          <div className="text-center py-20 text-red-500">Failed to load data</div>
        ) : (
          <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-green-100 dark:border-green-900/30"
              >
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <TrendingUp size={14} className="text-green-500" /> Revenue
                </div>
                <div className="text-3xl font-display font-bold text-gray-900 dark:text-white">
                  ₹{totals.revenue.toLocaleString()}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-red-100 dark:border-red-900/30"
              >
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <TrendingDown size={14} className="text-red-500" /> Expenses
                </div>
                <div className="text-3xl font-display font-bold text-gray-900 dark:text-white">
                  ₹{totals.expense.toLocaleString()}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                className={`bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden ${totals.profit >= 0 ? 'bg-gradient-to-br from-green-50 to-white dark:from-green-900/10 dark:to-gray-800' : 'bg-gradient-to-br from-red-50 to-white dark:from-red-900/10 dark:to-gray-800'
                  }`}
              >
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <DollarSign size={14} /> Net Profit
                </div>
                <div className={`text-3xl font-display font-bold ${totals.profit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                  ₹{totals.profit.toLocaleString()}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700"
              >
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <Activity size={14} className="text-primary-500" /> Margin
                </div>
                <div className="text-3xl font-display font-bold text-gray-900 dark:text-white">
                  {totals.margin}%
                </div>
              </motion.div>
            </div>

            {/* Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700"
            >
              <h3 className="font-bold text-lg mb-6 text-gray-900 dark:text-white">Financial Overview</h3>

              <div className="h-64 flex items-end gap-2 sm:gap-4 overflow-x-auto pb-2">
                {data.map((item, i) => (
                  <div key={item.date} className="flex-1 min-w-[40px] flex flex-col items-center gap-2 group relative">
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 bg-gray-900 text-white text-xs p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                      <div className="font-bold">{item.date}</div>
                      <div className="text-green-300">Rev: ₹{item.revenue}</div>
                      <div className="text-red-300">Exp: ₹{item.expense}</div>
                      <div className="border-t border-gray-700 mt-1 pt-1 font-bold">Profit: ₹{item.profit}</div>
                    </div>

                    <div className="w-full flex justify-center items-end h-full gap-1">
                      {/* Revenue Bar */}
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${(item.revenue / maxVal) * 100}%` }}
                        className="w-1/2 bg-green-500/80 hover:bg-green-500 rounded-t-md transition-colors"
                      />
                      {/* Expense Bar */}
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${(item.expense / maxVal) * 100}%` }}
                        className="w-1/2 bg-red-500/80 hover:bg-red-500 rounded-t-md transition-colors"
                      />
                    </div>
                    <div className="text-[10px] text-gray-400 font-medium rotate-0 whitespace-nowrap">
                      {new Date(item.date).getDate()} {new Date(item.date).toLocaleString('default', { month: 'short' })}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
