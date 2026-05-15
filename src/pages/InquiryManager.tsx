import React, { useState, useEffect } from 'react';
import { 
  Inbox, 
  Search, 
  Plus, 
  Phone, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  XCircle,
  MoreVertical,
  Filter
} from 'lucide-react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { cn, formatDate } from '../lib/utils';

export const InquiryManager: React.FC = () => {
  const { profile } = useAuth();
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!profile?.schoolId) return;

    const fetchInquiries = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'inquiries'),
          where('schoolId', '==', profile.schoolId),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        setInquiries(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'inquiries');
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
  }, [profile?.schoolId]);

  const filteredInquiries = inquiries.filter(i => 
    i.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.phone?.includes(searchTerm)
  );

  const statusColors: any = {
    'pending': 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    'followed-up': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    'admitted': 'bg-green-500/10 text-green-400 border-green-500/20',
    'closed': 'bg-red-500/10 text-red-400 border-red-500/20'
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold">Admissions Inquiry</h1>
          <p className="text-slate-400">Track and follow up with potential admissions.</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          <span>New Inquiry</span>
        </button>
      </div>

      <div className="glass-card flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text" 
            placeholder="Search inquiries by student name or phone..." 
            className="glass-input pl-12 w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 transition-all text-slate-400">
           <Filter size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="glass-card h-24 animate-pulse" />
          ))
        ) : filteredInquiries.map((inquiry) => (
          <motion.div
            key={inquiry.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-blue-500/30 transition-all"
          >
            <div className="flex items-center gap-4 flex-1">
               <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400 shrink-0">
                  <Inbox size={24} />
               </div>
               <div>
                 <h4 className="font-bold text-slate-100">{inquiry.studentName}</h4>
                 <p className="text-xs text-slate-500 font-medium">Looking for {inquiry.class} • Sourced from {inquiry.source || 'Walk-in'}</p>
               </div>
            </div>

            <div className="flex flex-wrap gap-4 md:gap-8 items-center">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Phone size={14} className="text-blue-400" />
                <span className="font-mono">{inquiry.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Clock size={14} className="text-slate-500" />
                <span>{inquiry.createdAt ? formatDate(inquiry.createdAt.toDate()) : '---'}</span>
              </div>
              <span className={cn(
                "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                statusColors[inquiry.status] || 'bg-slate-500/10 text-slate-400'
              )}>
                {inquiry.status}
              </span>
            </div>

            <div className="flex items-center gap-2 ml-auto">
               <button className="p-2.5 rounded-xl bg-slate-950 border border-slate-900 text-slate-400 hover:text-blue-400 transition-colors">
                  <MessageSquare size={18} />
               </button>
               <button className="p-2.5 rounded-xl bg-slate-950 border border-slate-900 text-slate-400 hover:text-white transition-colors">
                  <MoreVertical size={18} />
               </button>
            </div>
          </motion.div>
        ))}
      </div>
      
      {!loading && filteredInquiries.length === 0 && (
         <div className="glass-card py-20 text-center">
           <Inbox size={48} className="mx-auto mb-4 opacity-10" />
           <p className="text-slate-500">No recent inquiries to show.</p>
         </div>
      )}
    </div>
  );
};
