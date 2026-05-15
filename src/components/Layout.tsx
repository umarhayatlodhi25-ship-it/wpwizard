import React, { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  School, 
  Users, 
  UserRound, 
  GraduationCap, 
  ClipboardCheck, 
  Receipt, 
  BookOpen, 
  CreditCard, 
  Settings, 
  LogOut,
  ChevronRight,
  Menu,
  X,
  Bell,
  Search,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';
import { auth } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarLinkProps {
  to: string;
  icon: any;
  label: string;
  collapsed: boolean;
}

const SidebarLink: React.FC<SidebarLinkProps> = ({ to, icon: Icon, label, collapsed }) => (
  <NavLink
    to={to}
    className={({ isActive }) => cn(
      "nav-link mb-1",
      isActive && "nav-link-active"
    )}
  >
    <Icon size={24} className="shrink-0" />
    {!collapsed && (
      <motion.span
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -10 }}
        className="whitespace-nowrap"
      >
        {label}
      </motion.span>
    )}
  </NavLink>
);

export const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  const superAdminLinks = [
    { to: '/super-admin', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/super-admin/schools', icon: School, label: 'Manage Schools' },
    { to: '/super-admin/subscriptions', icon: CreditCard, label: 'Subscriptions' },
    { to: '/super-admin/notifications', icon: Bell, label: 'Global Alerts' },
    { to: '/super-admin/support', icon: HelpCircle, label: 'Support' },
  ];

  const schoolAdminLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/students', icon: GraduationCap, label: 'Students' },
    { to: '/staff', icon: UserRound, label: 'Staff' },
    { to: '/attendance', icon: ClipboardCheck, label: 'Attendance' },
    { to: '/fees', icon: Receipt, label: 'Fees' },
    { to: '/academics', icon: BookOpen, label: 'Academics' },
    { to: '/exams', icon: ClipboardCheck, label: 'Exams' },
    { to: '/inquiries', icon: Search, label: 'Inquiries' },
  ];

  const links = profile?.role === 'super-admin' ? superAdminLinks : schoolAdminLinks;

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans">
      {/* Laptop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 80 : 280 }}
        className="hidden md:flex flex-col border-r border-slate-900 bg-slate-950/50 backdrop-blur-xl sticky top-0 h-screen z-50 p-4"
      >
        <div className="flex items-center gap-3 px-2 mb-10 h-12">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/30">
            <School className="text-white" size={24} />
          </div>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl font-display font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent"
            >
              TaleemiDunya
            </motion.span>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto no-scrollbar">
          {links.map((link) => (
            <SidebarLink key={link.to} to={link.to} icon={link.icon} label={link.label} collapsed={collapsed} />
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-slate-900">
          <SidebarLink to="/settings" icon={Settings} label="Settings" collapsed={collapsed} />
          <button
            onClick={handleLogout}
            className={cn(
              "nav-link w-full text-red-400 hover:bg-red-500/10 hover:text-red-300",
              collapsed && "justify-center"
            )}
          >
            <LogOut size={24} className="shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
        
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-all shadow-xl"
        >
          <ChevronRight size={14} className={cn("transition-transform", !collapsed && "rotate-180")} />
        </button>
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              className="fixed inset-y-0 left-0 w-[280px] bg-slate-950 border-r border-slate-900 z-[70] p-4 flex flex-col md:hidden"
            >
              <div className="flex items-center justify-between mb-10">
                 <div className="flex items-center gap-3 px-2">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                      <School className="text-white" size={24} />
                    </div>
                    <span className="text-xl font-display font-bold">TaleemiDunya</span>
                  </div>
                  <button onClick={() => setMobileOpen(false)} className="text-slate-400"><X /></button>
              </div>
              <nav className="flex-1 overflow-y-auto">
                {links.map((link) => (
                  <SidebarLink key={link.to} to={link.to} icon={link.icon} label={link.label} collapsed={false} />
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Navbar */}
        <header className="h-20 border-b border-slate-900/50 bg-slate-950/20 backdrop-blur-md sticky top-0 z-40 px-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 text-slate-400"
            >
              <Menu />
            </button>
            <div className="hidden lg:flex items-center gap-2 bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2 w-96">
              <Search className="text-slate-500" size={18} />
              <input
                type="text"
                placeholder="Search anything..."
                className="bg-transparent border-none outline-none text-sm w-full placeholder:text-slate-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 relative">
              <Bell size={22} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-slate-950"></span>
            </button>
            
            <div className="flex items-center gap-3 pl-4 border-l border-slate-900">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium">{profile?.name || 'User'}</p>
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">{profile?.role || 'Role'}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 p-0.5 relative">
                {profile?.photoUrl ? (
                  <img src={profile.photoUrl} alt="Avatar" className="w-full h-full rounded-lg object-cover" />
                ) : (
                  <div className="w-full h-full rounded-lg bg-blue-600/20 flex items-center justify-center text-blue-400 font-bold">
                    {profile?.name?.charAt(0) || 'U'}
                  </div>
                )}
                {profile?.role === 'super-admin' && (
                  <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-0.5 border-2 border-slate-950">
                    <ShieldCheck size={10} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
