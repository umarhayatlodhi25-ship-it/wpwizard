import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  UserRound, 
  Mail, 
  Phone, 
  Briefcase,
  MoreVertical,
  Edit2,
  Trash2,
  UserCheck,
  UserX
} from 'lucide-react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { cn, formatCurrency, formatDate } from '../lib/utils';

export const StaffManager: React.FC = () => {
  const { profile } = useAuth();
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!profile?.schoolId) return;

    const fetchStaff = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'staff'),
          where('schoolId', '==', profile.schoolId),
          orderBy('name', 'asc')
        );
        const snapshot = await getDocs(q);
        setStaff(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'staff');
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, [profile?.schoolId]);

  const filteredStaff = staff.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.designation?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold">Staff & Teachers</h1>
          <p className="text-slate-400">Manage your educators and administrative staff.</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          <span>Add Staff Member</span>
        </button>
      </div>

      <div className="glass-card flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text" 
            placeholder="Search by name, designation, or employee ID..." 
            className="glass-input pl-12 w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="glass-card h-48 animate-pulse" />
          ))
        ) : filteredStaff.map((member) => (
          <motion.div
            key={member.id}
            whileHover={{ y: -5 }}
            className="glass-card p-0 overflow-hidden group"
          >
            <div className="h-2 bg-blue-600/50 w-full" />
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex gap-4">
                   <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-400">
                     <UserRound size={28} />
                   </div>
                   <div>
                     <h3 className="font-bold text-lg">{member.name}</h3>
                     <p className="text-blue-400 text-sm font-medium">{member.designation}</p>
                   </div>
                </div>
                <button className="text-slate-600 hover:text-white">
                  <MoreVertical size={20} />
                </button>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-900">
                <div className="flex items-center gap-3 text-sm text-slate-400">
                  <Mail size={14} />
                  <span>{member.email || 'no-email@school.com'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-400">
                  <Phone size={14} />
                  <span>{member.phone || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between mt-4 pt-2">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "w-2 h-2 rounded-full",
                      member.isActive ? "bg-green-500" : "bg-red-500"
                    )} />
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      {member.isActive ? 'Active' : 'On Leave'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-200">{formatCurrency(member.salary || 0)}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900/50 px-6 py-3 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
               <button className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1">
                 <Edit2 size={12} /> Edit Details
               </button>
               <button className="text-xs font-bold text-slate-500 hover:text-white">
                 Attendance Logs
               </button>
            </div>
          </motion.div>
        ))}
      </div>
      
      {!loading && filteredStaff.length === 0 && (
        <div className="glass-card py-20 text-center">
          <Briefcase size={48} className="mx-auto mb-4 opacity-10" />
          <p className="text-slate-500 italic">No staff members found.</p>
        </div>
      )}
    </div>
  );
};
