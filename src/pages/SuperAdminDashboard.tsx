import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  CreditCard, 
  TrendingUp, 
  Plus, 
  Search,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Clock,
  School
} from 'lucide-react';
import { doc, collection, query, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { formatDate, formatCurrency, cn } from '../lib/utils';

const statsData = [
  { name: 'Jan', revenue: 4000, schools: 4 },
  { name: 'Feb', revenue: 3000, schools: 7 },
  { name: 'Mar', revenue: 2000, schools: 12 },
  { name: 'Apr', revenue: 2780, schools: 15 },
  { name: 'May', revenue: 1890, schools: 18 },
  { name: 'Jun', revenue: 2390, schools: 22 },
  { name: 'Jul', revenue: 3490, schools: 25 },
];

const StatCard = ({ title, value, icon: Icon, trend, color }: any) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="glass-card flex flex-col gap-4 overflow-hidden relative"
  >
    <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 bg-${color}-500 blur-2xl`} />
    <div className="flex justify-between items-start">
      <div className={cn("p-3 rounded-xl", `bg-${color}-500/10 text-${color}-400`)}>
        <Icon size={24} />
      </div>
      <span className={cn("text-xs font-bold px-2 py-1 rounded-full", trend > 0 ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400")}>
        {trend > 0 ? '+' : ''}{trend}%
      </span>
    </div>
    <div>
      <p className="text-slate-400 text-sm font-medium">{title}</p>
      <h3 className="text-3xl font-display font-bold mt-1">{value}</h3>
    </div>
  </motion.div>
);

export const SuperAdminDashboard: React.FC = () => {
  const [schools, setSchools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchools = async () => {
      const q = query(collection(db, 'schools'));
      const snapshot = await getDocs(q);
      setSchools(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    };
    fetchSchools();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-display font-bold">Platform Overview</h1>
          <p className="text-slate-400 mt-1">Welcome back, Super Admin. Here is what's happening today.</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          <span>New School</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Schools" value={schools.length || '25'} icon={Building2} trend={12} color="blue" />
        <StatCard title="Active Subscriptions" value="22" icon={CheckCircle2} trend={8} color="green" />
        <StatCard title="Monthly Revenue" value={formatCurrency(450000)} icon={TrendingUp} trend={15} color="purple" />
        <StatCard title="System Users" value="1,240" icon={Users} trend={24} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card h-[400px] flex flex-col">
          <h3 className="text-lg font-bold mb-6">Revenue Performance</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={statsData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `â‚¨${v/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">Recent Schools</h3>
            <button className="text-blue-400 text-sm hover:underline">View All</button>
          </div>
          <div className="space-y-6 flex-1">
            {schools.slice(0, 5).map((school, i) => (
              <Link 
                key={school.id || i} 
                to={`/super-admin/schools/${school.id}`}
                className="flex gap-4 items-center group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                  <School className="text-blue-500" size={20} />
                </div>
                <div className="flex-1">
                  <p className="font-medium group-hover:text-blue-400 transition-colors uppercase tracking-wide">
                    {school.name || "Beaconhouse Model"}
                  </p>
                  <p className="text-xs text-slate-500 font-bold uppercase">{school.subscriptionPlan || "Yearly"} Plan</p>
                </div>
                <div className="text-right">
                  <span className="inline-block w-2 h-2 rounded-full bg-green-500" />
                </div>
              </Link>
            ))}
            {schools.length === 0 && Array(5).fill(0).map((_, i) => (
               <div key={i} className="flex gap-4 items-center opacity-50">
                <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800" />
                <div className="flex-1 space-y-2">
                  <div className="h-2 w-3/4 bg-slate-800 rounded" />
                  <div className="h-2 w-1/2 bg-slate-800 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <h3 className="text-xl font-bold">Detailed School Management</h3>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input type="text" placeholder="Search schools..." className="glass-input pl-10 w-full py-2" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-sm">
                <th className="pb-4 pt-1 font-semibold px-4 italic serif">School Identity</th>
                <th className="pb-4 pt-1 font-semibold px-4 italic serif">Subscription</th>
                <th className="pb-4 pt-1 font-semibold px-4 italic serif">Status</th>
                <th className="pb-4 pt-1 font-semibold px-4 italic serif">Created</th>
                <th className="pb-4 pt-1 font-semibold px-4 italic serif text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900">
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="py-8 px-4 bg-slate-900/5"></td>
                  </tr>
                ))
              ) : schools.map((school) => (
                <tr key={school.id} className="group hover:bg-white/2 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-600/10 flex items-center justify-center text-blue-500 font-bold">
                        {(school.name || "S").charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-200">{school.name || "Unnamed School"}</p>
                        <p className="text-xs text-slate-500 font-mono tracking-tight">{school.domain || "no-domain.com"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm">
                    <p className="font-medium text-slate-300">{school.subscriptionPlan || "Monthly"}</p>
                    <p className="text-xs text-slate-500 italic">
                      Expires: {school.expiryDate ? formatDate(new Date(school.expiryDate)) : "N/A"}
                    </p>
                  </td>
                  <td className="py-4 px-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                      school.status === 'active' ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"
                    )}>
                      {school.status || "Active"}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-slate-400 font-mono">
                    {school.createdAt ? formatDate(school.createdAt.toDate()) : "---"}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex justify-end items-center gap-2">
                      <Link 
                        to={`/super-admin/schools/${school.id}`}
                        className="px-3 py-1.5 rounded-lg bg-blue-600/10 text-blue-400 text-xs font-bold hover:bg-blue-600 hover:text-white transition-all"
                      >
                        Details
                      </Link>
                      <button className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white">
                        <MoreVertical size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && schools.length === 0 && (
                <tr>
                   <td colSpan={5} className="py-20 text-center text-slate-500 font-medium">
                     No schools found. Add a new one to get started.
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
