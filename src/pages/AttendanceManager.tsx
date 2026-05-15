import React, { useState, useEffect } from 'react';
import { 
  ClipboardCheck, 
  Search, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle,
  Save,
  Filter
} from 'lucide-react';
import { collection, query, where, getDocs, orderBy, setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { cn, formatDate } from '../lib/utils';

export const AttendanceManager: React.FC = () => {
  const { profile } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedClass, setSelectedClass] = useState('Class 1');

  useEffect(() => {
    if (!profile?.schoolId) return;

    const fetchStudents = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'students'),
          where('schoolId', '==', profile.schoolId),
          where('class', '==', selectedClass),
          orderBy('name', 'asc')
        );
        const snapshot = await getDocs(q);
        const studentData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setStudents(studentData);
        
        // Default everyone to present
        const initialAttendance: Record<string, string> = {};
        studentData.forEach(s => {
          initialAttendance[s.id] = 'present';
        });
        
        // Fetch existing attendance for this date
        const attQ = query(
          collection(db, 'attendance'),
          where('schoolId', '==', profile.schoolId),
          where('date', '==', date),
          where('class', '==', selectedClass)
        );
        const attSnapshot = await getDocs(attQ);
        attSnapshot.docs.forEach(doc => {
          const data = doc.data();
          initialAttendance[data.userId] = data.status;
        });
        
        setAttendance(initialAttendance);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'students/attendance');
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [profile?.schoolId, selectedClass, date]);

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const saveAttendance = async () => {
    if (!profile?.schoolId) return;
    setSaving(true);
    try {
      const batchPromises = Object.entries(attendance).map(([studentId, status]) => {
        const attendanceId = `${profile.schoolId}_${studentId}_${date}`;
        return setDoc(doc(db, 'attendance', attendanceId), {
          schoolId: profile.schoolId,
          userId: studentId,
          userType: 'student',
          date: date,
          class: selectedClass,
          status: status,
          markedBy: profile.uid,
          updatedAt: serverTimestamp()
        });
      });
      await Promise.all(batchPromises);
      alert('Attendance saved successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'attendance');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Attendance Register</h1>
          <p className="text-slate-400">Mark daily attendance for your students.</p>
        </div>
        <button 
          onClick={saveAttendance}
          disabled={saving || students.length === 0}
          className="btn-primary flex items-center gap-2 px-8 h-12"
        >
          {saving ? <Clock className="animate-spin" /> : <Save size={20} />}
          <span>Save Register</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card flex items-center gap-4 p-4">
          <CalendarIcon className="text-blue-400" size={24} />
          <div className="flex-1">
            <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Select Date</p>
            <input 
              type="date" 
              className="bg-transparent border-none outline-none text-white w-full"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        <div className="glass-card flex items-center gap-4 p-4">
          <Filter className="text-purple-400" size={24} />
          <div className="flex-1">
            <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Select Class</p>
            <select 
              className="bg-transparent border-none outline-none text-white w-full appearance-none"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              {[1,2,3,4,5,6,7,8,9,10].map(c => (
                <option key={c} value={`Class ${c}`} className="bg-slate-900">Class {c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="glass-card grid grid-cols-2 gap-4 items-center px-6">
          <div>
            <p className="text-2xl font-bold text-green-400">
              {Object.values(attendance).filter(v => v === 'present').length}
            </p>
            <p className="text-[10px] text-slate-500 uppercase font-bold">Present</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-red-400">
              {Object.values(attendance).filter(v => v === 'absent').length}
            </p>
            <p className="text-[10px] text-slate-500 uppercase font-bold">Absent</p>
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-sm uppercase tracking-wider font-bold">
                <th className="pb-4 pt-4 px-6">Student Info</th>
                <th className="pb-4 pt-4 px-6 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/50">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={2} className="py-8 px-6 bg-slate-900/10"></td>
                  </tr>
                ))
              ) : students.map((student) => (
                <tr key={student.id} className="group hover:bg-white/2 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-100">{student.name}</p>
                        <p className="text-xs text-slate-500 font-mono">Roll: {student.rollNo || '---'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex justify-center items-center gap-4">
                      <button 
                        onClick={() => handleStatusChange(student.id, 'present')}
                        className={cn(
                          "flex flex-col items-center gap-1 group/btn",
                          attendance[student.id] === 'present' ? "text-green-500" : "text-slate-600 hover:text-green-400"
                        )}
                      >
                        <div className={cn(
                          "w-10 h-10 rounded-xl border flex items-center justify-center transition-all",
                          attendance[student.id] === 'present' ? "bg-green-500/10 border-green-500/50 shadow-lg shadow-green-500/10" : "border-slate-800"
                        )}>
                          <CheckCircle2 size={20} />
                        </div>
                        <span className="text-[10px] font-bold uppercase">Present</span>
                      </button>

                      <button 
                         onClick={() => handleStatusChange(student.id, 'absent')}
                         className={cn(
                          "flex flex-col items-center gap-1 group/btn",
                          attendance[student.id] === 'absent' ? "text-red-500" : "text-slate-600 hover:text-red-400"
                        )}
                      >
                        <div className={cn(
                          "w-10 h-10 rounded-xl border flex items-center justify-center transition-all",
                          attendance[student.id] === 'absent' ? "bg-red-500/10 border-red-500/50 shadow-lg shadow-red-500/10" : "border-slate-800"
                        )}>
                          <XCircle size={20} />
                        </div>
                        <span className="text-[10px] font-bold uppercase">Absent</span>
                      </button>

                      <button 
                         onClick={() => handleStatusChange(student.id, 'leave')}
                         className={cn(
                          "flex flex-col items-center gap-1 group/btn",
                          attendance[student.id] === 'leave' ? "text-orange-500" : "text-slate-600 hover:text-orange-400"
                        )}
                      >
                        <div className={cn(
                          "w-10 h-10 rounded-xl border flex items-center justify-center transition-all",
                          attendance[student.id] === 'leave' ? "bg-orange-500/10 border-orange-500/50 shadow-lg shadow-orange-500/10" : "border-slate-800"
                        )}>
                          <Clock size={20} />
                        </div>
                        <span className="text-[10px] font-bold uppercase">Leave</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {!loading && students.length === 0 && (
          <div className="py-20 text-center text-slate-500">
            <AlertCircle size={48} className="mx-auto mb-4 opacity-10" />
            <p>No students found in {selectedClass}.</p>
          </div>
        )}
      </div>
    </div>
  );
};
