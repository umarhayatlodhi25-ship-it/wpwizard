import React from 'react';
import { 
  Users, 
  GraduationCap, 
  UserRound, 
  ClipboardCheck, 
  Receipt, 
  TrendingUp,
  Inbox,
  Clock,
  ArrowUpRight,
  Plus
} from 'lucide-react';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency, cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

const attendanceData = [
  { day: 'Mon', present: 85, absent: 5 },
  { day: 'Tue', present: 88, absent: 2 },
  { day: 'Wed', present: 82, absent: 8 },
  { day: 'Thu', present: 90, absent: 0 },
  { day: 'Fri', present: 78, absent: 12 },
];

const ModuleCard = ({ title, value, icon: Icon, color, onClick }: any) => (
  <motion.div
    whileHover={{ y: -5, scale: 1.02 }}
    onClick={onClick}
    className="glass-card cursor-pointer group"
  >
    <div className="flex justify-between items-start mb-4">
      <div className={cn("p-4 rounded-2xl", `bg-${color}-500/10 text-${color}-400 group-hover:scale-110 transition-transform`)}>
        <Icon size={28} />
      </div>
      <button className="text-slate-600 hover:text-blue-400 transition-colors">
        <ArrowUpRight size={20} />
      </button>
    </div>
    <p className="text-slate-400 font-medium">{title}</p>
    <h3 className="text-3xl font-display font-bold mt-1">{value}</h3>
  </motion.div>
);

export const SchoolAdminDashboard: React.FC = () => {
  const { profile } = useAuth();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-display font-bold">School Overview</h1>
          <p className="text-slate-400 mt-1">Hello, {profile?.name}. Manage your institution efficiently.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 transition-all text-sm font-medium">Generate Reports</button>
          <button className="btn-primary flex items-center gap-2">
            <Plus size={18} />
            <span>Quick Action</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <ModuleCard title="Total Students" value="450" icon={GraduationCap} color="blue" />
        <ModuleCard title="Total Staff" value="32" icon={UserRound} color="purple" />
        <ModuleCard title="Inquiries" value="12" icon={Inbox} color="orange" />
        <ModuleCard title="Collection (Month)" value={formatCurrency(125000)} icon={Receipt} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card h-[400px] flex flex-col">
          <h3 className="text-lg font-bold mb-6">Attendance Trends (This Week)</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                />
                <Bar dataKey="present" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card flex flex-col">
          <h3 className="text-lg font-bold mb-6">Recent Activities</h3>
          <div className="space-y-6 flex-1 overflow-y-auto no-scrollbar">
            {[
              { text: 'Ayesha Khan marked present', time: '5 mins ago', type: 'attendance' },
              { text: 'Fee Challan generated for Class 10', time: '12 mins ago', type: 'fee' },
              { text: 'New Inquiry: Ali Raza (Class 5)', time: '1 hour ago', type: 'inquiry' },
              { text: 'Late Attendance: Staff members (3)', time: '2 hours ago', type: 'staff' },
              { text: 'Exam Result published for Section A', time: '4 hours ago', type: 'exam' },
            ].map((activity, i) => (
              <div key={i} className="flex gap-4 items-start relative pb-6 border-l border-slate-800 ml-2 pl-6 last:pb-0">
                <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-slate-900 border-2 border-slate-800" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.text}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 flex items-center gap-1">
                    <Clock size={10} />
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Add Fee', icon: Receipt, desc: 'Generate single or bulk challans', color: 'bg-emerald-500/10 text-emerald-400' },
          { title: 'Exams', icon: ClipboardCheck, desc: 'Manage exam schedules and results', color: 'bg-violet-500/10 text-violet-400' },
          { title: 'SMS', icon: Users, desc: 'Send bulk notifications to parents', color: 'bg-sky-500/10 text-sky-400' },
        ].map((tool, i) => (
          <motion.div 
            key={i}
            whileHover={{ scale: 1.02 }}
            className="glass-card flex items-center gap-5 p-5 cursor-pointer border-l-4 border-l-transparent hover:border-l-blue-500 transition-all"
          >
            <div className={cn("p-4 rounded-xl shrink-0", tool.color)}>
              <tool.icon size={24} />
            </div>
            <div>
              <h4 className="font-bold">{tool.title}</h4>
              <p className="text-xs text-slate-500 mt-0.5">{tool.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
