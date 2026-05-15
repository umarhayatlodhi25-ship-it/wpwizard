import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  MoreVertical, 
  UserPlus, 
  Download, 
  FileText, 
  Trash2, 
  Edit2,
  ChevronLeft,
  ChevronRight,
  GraduationCap
} from 'lucide-react';
import { collection, query, where, getDocs, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatDate } from '../lib/utils';

export const StudentManager: React.FC = () => {
  const { profile } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    if (!profile?.schoolId) return;

    const fetchStudents = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'students'),
          where('schoolId', '==', profile.schoolId),
          orderBy('name', 'asc')
        );
        const snapshot = await getDocs(q);
        setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'students');
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [profile?.schoolId]);

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.rollNo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Student Manager</h1>
          <p className="text-slate-400">Total {students.length} students enrolled in your institution.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button className="flex-1 md:flex-none px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 transition-all text-sm font-medium flex items-center justify-center gap-2">
            <Download size={18} />
            <span>Export</span>
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex-1 md:flex-none btn-primary flex items-center justify-center gap-2"
          >
            <UserPlus size={18} />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      <div className="glass-card p-4 md:p-6 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input 
            type="text" 
            placeholder="Search by name, roll number..." 
            className="glass-input pl-12 w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button className="px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 transition-all text-sm font-medium flex items-center gap-2">
            <Filter size={18} />
            <span>Filter</span>
          </button>
          <select className="glass-input py-3 min-w-[140px] appearance-none">
            <option>All Classes</option>
            <option>Class 1</option>
            <option>Class 2</option>
          </select>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-sm uppercase tracking-wider font-bold">
                <th className="pb-4 pt-1 px-6 font-semibold">Student Info</th>
                <th className="pb-4 pt-1 px-6 font-semibold">Class / Section</th>
                <th className="pb-4 pt-1 px-6 font-semibold">Admission Date</th>
                <th className="pb-4 pt-1 px-6 font-semibold">Status</th>
                <th className="pb-4 pt-1 px-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="py-8 px-6 bg-slate-900/10"></td>
                  </tr>
                ))
              ) : filteredStudents.map((student) => (
                <tr key={student.id} className="group hover:bg-white/5 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-400 font-bold">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-200">{student.name}</p>
                        <p className="text-xs text-slate-500 font-mono tracking-tight">Reg: {student.rollNo || 'N/A'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-slate-300">{student.class}</span>
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Section {student.section || 'A'}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-slate-400 font-mono">
                    {student.admissionDate ? formatDate(student.admissionDate) : '---'}
                  </td>
                  <td className="py-4 px-6">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                      student.isActive ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"
                    )}>
                      {student.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg" title="Edit">
                        <Edit2 size={16} />
                      </button>
                      <button className="p-2 hover:bg-blue-500/10 text-blue-400 rounded-lg" title="View Profile">
                        <FileText size={16} />
                      </button>
                      <button className="p-2 hover:bg-red-500/10 text-red-400 rounded-lg" title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center text-slate-500">
                    <div className="flex flex-col items-center">
                      <GraduationCap size={48} className="mb-4 opacity-10" />
                      <p>No students found matches your search.</p>
                      <button onClick={() => setIsAddModalOpen(true)} className="text-blue-400 mt-2 hover:underline">Add your first student</button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-slate-900 flex justify-between items-center bg-slate-900/20">
          <p className="text-xs text-slate-500">Showing 1 to {filteredStudents.length} of {students.length} entries</p>
          <div className="flex gap-2">
             <button className="p-2 rounded-lg border border-slate-800 text-slate-600 hover:text-white disabled:opacity-50" disabled><ChevronLeft size={18}/></button>
             <button className="p-2 rounded-lg border border-slate-800 text-slate-600 hover:text-white disabled:opacity-50" disabled><ChevronRight size={18}/></button>
          </div>
        </div>
      </div>
    </div>
  );
};
