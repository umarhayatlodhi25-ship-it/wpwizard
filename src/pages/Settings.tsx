import React from 'react';
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Globe, 
  HelpCircle, 
  CreditCard,
  Camera,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const Settings: React.FC = () => {
  const { profile } = useAuth();

  const sections = [
    { id: 'profile', label: 'My Profile', icon: User, desc: 'Manage your personal details and bio.' },
    { id: 'notifications', label: 'Notifications', icon: Bell, desc: 'Configure how you receive alerts.' },
    { id: 'security', label: 'Security', icon: Shield, desc: 'Password, 2FA and account access.' },
    { id: 'appearance', label: 'Appearance', icon: Palette, desc: 'Customize themes and dashboard layout.' },
    { id: 'organization', label: 'School Profile', icon: Globe, desc: 'Update school details and domains.' },
    { id: 'billing', label: 'Subscription', icon: CreditCard, desc: 'Manage your SaaS subscription plan.' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">System Settings</h1>
        <p className="text-slate-400">Configure institutional preferences and global system behavior.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card flex flex-col items-center text-center p-8">
            <div className="relative group mb-4">
              <div className="w-24 h-24 rounded-2xl bg-blue-600/10 border-2 border-dashed border-blue-500/30 flex items-center justify-center p-1 overflow-hidden transition-all group-hover:bg-blue-600/20">
                {profile?.photoUrl ? (
                  <img src={profile.photoUrl} alt="Profile" className="w-full h-full rounded-xl object-cover" />
                ) : (
                  <User size={40} className="text-blue-400" />
                )}
              </div>
              <button className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/30 hover:scale-110 transition-transform">
                <Camera size={14} />
              </button>
            </div>
            
            <h3 className="text-xl font-bold">{profile?.name}</h3>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">{profile?.role}</p>
            <p className="text-sm text-slate-400 mt-3 italic underline decoration-blue-500/20">{profile?.email}</p>
          </div>

          <div className="glass-card p-6">
             <h4 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4">Account Status</h4>
             <div className="space-y-4">
               <div className="flex justify-between items-center text-sm">
                 <span className="text-slate-400">Status</span>
                 <span className="text-green-400 font-bold">Active</span>
               </div>
               <div className="flex justify-between items-center text-sm">
                 <span className="text-slate-400">Member Since</span>
                 <span className="text-slate-200">May 2023</span>
               </div>
             </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
           {sections.map((section) => (
             <motion.div
               key={section.id}
               whileHover={{ x: 10 }}
               className="glass-card flex items-center justify-between group cursor-pointer border-l-4 border-l-transparent hover:border-l-blue-500 transition-all"
             >
                <div className="flex items-center gap-5">
                   <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 group-hover:text-blue-400 transition-colors">
                      <section.icon size={22} />
                   </div>
                   <div>
                     <h4 className="font-bold text-slate-100">{section.label}</h4>
                     <p className="text-sm text-slate-500">{section.desc}</p>
                   </div>
                </div>
                <ChevronRight className="text-slate-700 group-hover:text-white transition-all" size={20} />
             </motion.div>
           ))}

           <div className="pt-6">
              <button className="w-full p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-red-500 font-bold text-sm hover:bg-red-500/10 transition-all">
                Delete Account & Data Permanently
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
