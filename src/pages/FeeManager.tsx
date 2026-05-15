import React, { useState, useEffect } from 'react';
import { 
  Receipt, 
  Search, 
  Plus, 
  Filter, 
  Download, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  CreditCard,
  TrendingUp,
  X
} from 'lucide-react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatCurrency, formatDate } from '../lib/utils';

export const FeeManager: React.FC = () => {
  const { profile } = useAuth();
  const [challans, setChallans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'unpaid' | 'paid'>('all');

  useEffect(() => {
    if (!profile?.schoolId) return;

    const fetchChallans = async () => {
      setLoading(true);
      try {
        let q = query(
          collection(db, 'challans'),
          where('schoolId', '==', profile.schoolId),
          orderBy('year', 'desc')
        );
        
        if (activeTab === 'unpaid') q = query(q, where('status', '==', 'unpaid'));
        if (activeTab === 'paid') q = query(q, where('status', '==', 'paid'));

        const snapshot = await getDocs(q);
        setChallans(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'challans');
      } finally {
        setLoading(false);
      }
    };

    fetchChallans();
  }, [profile?.schoolId, activeTab]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Fee & Collections</h1>
          <p className="text-slate-400">Manage invoices, tracking payments, and revenue.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
           <button className="flex-1 md:flex-none px-6 py-3 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 transition-all text-sm font-medium flex items-center justify-center gap-2">
            <Download size={18} />
            <span>Reports</span>
          </button>
          <button className="flex-1 md:flex-none btn-primary flex items-center justify-center gap-2">
            <Plus size={18} />
            <span>Bulk Generate</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div whileHover={{ y: -5 }} className="glass-card relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-green-500/10 rounded-full blur-2xl" />
          <TrendingUp className="text-green-400 mb-4" size={24} />
          <p className="text-slate-400 text-sm font-medium">Monthly Collection</p>
          <h3 className="text-3xl font-display font-bold mt-1 text-green-400">{formatCurrency(458000)}</h3>
          <p className="text-[10px] text-green-500 font-bold uppercase mt-2">+12% from last month</p>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass-card relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-500/10 rounded-full blur-2xl" />
          <AlertCircle className="text-red-400 mb-4" size={24} />
          <p className="text-slate-400 text-sm font-medium">Pending Dues</p>
          <h3 className="text-3xl font-display font-bold mt-1 text-red-400">{formatCurrency(122500)}</h3>
          <p className="text-[10px] text-red-500 font-bold uppercase mt-2">Active Invoices: 42</p>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="glass-card relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl" />
          <CreditCard className="text-blue-400 mb-4" size={24} />
          <p className="text-slate-400 text-sm font-medium">Total Receivables</p>
          <h3 className="text-3xl font-display font-bold mt-1 text-white">{formatCurrency(580500)}</h3>
          <p className="text-[10px] text-slate-500 font-bold uppercase mt-2">FY 2024 - 2025</p>
        </motion.div>
      </div>

      <div className="glass-card">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-900">
            {(['all', 'unpaid', 'paid'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize",
                  activeTab === tab ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-400 hover:text-white"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input type="text" placeholder="Search student or ID..." className="glass-input pl-10 w-full py-2 text-sm" />
            </div>
            <button className="p-2.5 rounded-xl bg-slate-950 border border-slate-900 text-slate-400">
              <Filter size={18} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-sm uppercase tracking-widest font-bold">
                <th className="pb-4 pt-1 px-4">Challan Details</th>
                <th className="pb-4 pt-1 px-4">Student</th>
                <th className="pb-4 pt-1 px-4">Amount</th>
                <th className="pb-4 pt-1 px-4">Status</th>
                <th className="pb-4 pt-1 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/50">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse"><td colSpan={5} className="py-8 px-4 bg-slate-900/5"></td></tr>
                ))
              ) : challans.map((challan) => (
                <tr key={challan.id} className="group hover:bg-white/2 transition-colors">
                  <td className="py-4 px-4">
                    <p className="font-bold text-slate-200">#{challan.id.slice(-8).toUpperCase()}</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{challan.month} {challan.year}</p>
                  </td>
                  <td className="py-4 px-4">
                    <p className="font-medium">{challan.studentName || 'Sample Student'}</p>
                    <p className="text-xs text-slate-500">Class 10 - Section B</p>
                  </td>
                  <td className="py-4 px-4">
                    <p className="font-bold text-slate-200">{formatCurrency(challan.totalAmount || 0)}</p>
                    <p className="text-[10px] text-slate-500 font-mono">Due: {challan.dueDate || 'N/A'}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest border",
                      challan.status === 'paid' ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
                    )}>
                      {challan.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex justify-end gap-2">
                       <button className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg"><Download size={16} /></button>
                       <button className="p-2 hover:bg-slate-500/10 text-slate-400 rounded-lg"><ArrowUpRight size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && challans.length === 0 && (
                <tr>
                   <td colSpan={5} className="py-20 text-center text-slate-600">
                    <div className="flex flex-col items-center opacity-40">
                      <Receipt size={48} className="mb-4" />
                      <p>No challans found in this category.</p>
                    </div>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
