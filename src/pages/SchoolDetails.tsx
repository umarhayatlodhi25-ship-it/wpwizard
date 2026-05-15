import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  School, 
  MapPin, 
  Globe, 
  Mail, 
  Phone, 
  Calendar, 
  ShieldCheck, 
  AlertTriangle,
  CreditCard,
  Users,
  UserCheck,
  TrendingUp,
  ExternalLink,
  Edit3
} from 'lucide-react';
import { doc, getDoc, updateDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { motion } from 'motion/react';
import { formatDate, formatCurrency, cn } from '../lib/utils';

export const SchoolDetails: React.FC = () => {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const [school, setSchool] = useState<any>(null);
  const [stats, setStats] = useState({
    students: 0,
    staff: 0,
    revenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    adminEmail: '',
    website: '',
    domain: ''
  });

  useEffect(() => {
    const fetchSchoolData = async () => {
      if (!schoolId) return;
      setLoading(true);
      try {
        const schoolDoc = await getDoc(doc(db, 'schools', schoolId));
        if (schoolDoc.exists()) {
          const data = schoolDoc.data();
          setSchool({ id: schoolDoc.id, ...data });
          setFormData({
            name: data.name || '',
            address: data.address || '',
            phone: data.phone || '',
            adminEmail: data.adminEmail || '',
            website: data.website || '',
            domain: data.domain || ''
          });
          
          // Fetch some stats (simplified for multi-tenant demo)
          const studentsSnap = await getDocs(query(collection(db, 'students'), where('schoolId', '==', schoolId), limit(1)));
          const staffSnap = await getDocs(query(collection(db, 'staff'), where('schoolId', '==', schoolId), limit(1)));
          
          setStats({
            students: schoolDoc.data().studentCount || 0,
            staff: schoolDoc.data().staffCount || 0,
            revenue: schoolDoc.data().totalRevenue || 0
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `schools/${schoolId}`);
      } finally {
        setLoading(false);
      }
    };

    fetchSchoolData();
  }, [schoolId]);

  const handleToggleStatus = async () => {
    if (!schoolId || !school) return;
    setUpdating(true);
    try {
      const newStatus = school.status === 'active' ? 'deactivated' : 'active';
      const newIsActive = !school.isActive;
      
      await updateDoc(doc(db, 'schools', schoolId), {
        status: newStatus,
        isActive: newIsActive
      });
      
      setSchool(prev => ({ ...prev, status: newStatus, isActive: newIsActive }));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `schools/${schoolId}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleSave = async () => {
    if (!schoolId) return;
    setUpdating(true);
    try {
      await updateDoc(doc(db, 'schools', schoolId), formData);
      setSchool(prev => ({ ...prev, ...formData }));
      setIsEditing(false);
      alert('School details updated successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `schools/${schoolId}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!school) {
    return (
      <div className="glass-card flex flex-col items-center justify-center py-20">
        <AlertTriangle size={48} className="text-red-400 mb-4" />
        <h2 className="text-2xl font-bold">School Not Found</h2>
        <button onClick={() => navigate(-1)} className="mt-4 text-blue-400 hover:underline flex items-center gap-2">
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
      </div>
    );
  }

  const isExpired = school.expiryDate && new Date(school.expiryDate) < new Date();
  const isActive = school.isActive !== false; // Default to true if not specified

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-all"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-display font-bold">School Profiles</h1>
          <p className="text-slate-400 text-sm italic serif">Viewing identity and performance of {school.name}</p>
        </div>
        <div className="ml-auto flex items-center gap-6">
          <div className="flex items-center gap-3 bg-slate-900/50 px-4 py-2 rounded-xl border border-slate-800">
            <span className={cn("text-xs font-bold uppercase", isActive ? "text-emerald-400" : "text-red-400")}>
              {isActive ? 'Account Active' : 'Account Disabled'}
            </span>
            <button 
              onClick={handleToggleStatus}
              disabled={updating}
              className={cn(
                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none",
                isActive ? "bg-emerald-600" : "bg-slate-700"
              )}
            >
              <span
                className={cn(
                  "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                  isActive ? "translate-x-6" : "translate-x-1"
                )}
              />
            </button>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className={cn(
                "px-4 py-2 rounded-xl border text-sm font-bold flex items-center gap-2 transition-all",
                isEditing 
                  ? "bg-slate-800 border-slate-700 text-slate-300" 
                  : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
              )}
            >
              <Edit3 size={16} /> {isEditing ? 'Cancel' : 'Edit Data'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Identity Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-blue-600" />
            <div className="w-24 h-24 rounded-3xl bg-slate-950 border-2 border-slate-800 mx-auto flex items-center justify-center mb-6 shadow-2xl">
              {school.logoUrl ? (
                <img src={school.logoUrl} alt="Logo" className="w-full h-full object-contain p-2" />
              ) : (
                <School className="text-blue-500" size={48} />
              )}
            </div>
            <h2 className="text-2xl font-bold mb-1">{school.name}</h2>
            <p className="text-sm text-slate-500 font-mono tracking-tighter mb-6">{school.domain || 'taleem.domain.com'}</p>
            
            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-900/50">
               <div className="text-left">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Students</p>
                  <p className="text-xl font-bold">{stats.students}</p>
               </div>
               <div className="text-left">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Staff</p>
                  <p className="text-xl font-bold">{stats.staff}</p>
               </div>
            </div>
          </div>

          <div className="glass-card space-y-4">
             <h3 className="text-sm font-bold uppercase tracking-widest text-blue-400 mb-4">Contact Gateway</h3>
             <div className="space-y-4 text-sm">
                <div className="flex items-center gap-3 text-slate-400">
                  <Globe size={16} /> <span>{school.website || 'No website listed'}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-400">
                  <Mail size={16} /> <span>{school.adminEmail || 'admin@school.com'}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-400">
                  <Phone size={16} /> <span>{school.phone || '+92 (000) 0000000'}</span>
                </div>
                <div className="flex items-start gap-3 text-slate-400">
                  <MapPin size={16} className="shrink-0 mt-1" /> 
                  <span>{school.address || 'Street 1, Main Boulevard, Lahore, Pakistan'}</span>
                </div>
             </div>
          </div>
        </div>

        {/* Operational Stats / Edit Form */}
        <div className="lg:col-span-2 space-y-8">
           {isEditing ? (
             <motion.div 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="glass-card"
             >
               <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                 <Edit3 size={20} className="text-blue-400" />
                 Edit School Information
               </h3>
               
               <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase text-slate-500">School Name</label>
                     <input 
                       type="text" 
                       name="name"
                       value={formData.name}
                       onChange={handleInputChange}
                       className="glass-input w-full"
                       required
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase text-slate-500">Official Domain</label>
                     <input 
                       type="text" 
                       name="domain"
                       value={formData.domain}
                       onChange={handleInputChange}
                       className="glass-input w-full"
                       placeholder="e.g. cityschool.edu.pk"
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase text-slate-500">Admin Email</label>
                     <input 
                       type="email" 
                       name="adminEmail"
                       value={formData.adminEmail}
                       onChange={handleInputChange}
                       className="glass-input w-full"
                       required
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold uppercase text-slate-500">Phone Number</label>
                     <input 
                       type="text" 
                       name="phone"
                       value={formData.phone}
                       onChange={handleInputChange}
                       className="glass-input w-full"
                     />
                   </div>
                   <div className="space-y-2 md:col-span-2">
                     <label className="text-xs font-bold uppercase text-slate-500">Website URL</label>
                     <input 
                       type="url" 
                       name="website"
                       value={formData.website}
                       onChange={handleInputChange}
                       className="glass-input w-full"
                       placeholder="https://..."
                     />
                   </div>
                   <div className="space-y-2 md:col-span-2">
                     <label className="text-xs font-bold uppercase text-slate-500">Physical Address</label>
                     <textarea 
                       name="address"
                       value={formData.address}
                       onChange={handleInputChange}
                       className="glass-input w-full min-h-[100px] py-3"
                       placeholder="Enter full campus address..."
                     />
                   </div>
                 </div>

                 <div className="pt-6 flex justify-end gap-3">
                    <button 
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-6 py-2.5 rounded-xl text-sm font-bold text-slate-400 hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={updating}
                      className="btn-primary px-8 flex items-center gap-2"
                    >
                      {updating ? <Clock className="animate-spin" size={18} /> : <ShieldCheck size={18} />}
                      Save Changes
                    </button>
                 </div>
               </form>
             </motion.div>
           ) : (
             <>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div whileHover={{ scale: 1.02 }} className="glass-card border-l-4 border-l-purple-600">
                 <div className="flex justify-between items-start mb-4">
                   <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                      <CreditCard size={20} />
                   </div>
                   <span className="text-[10px] font-bold uppercase py-0.5 px-2 bg-slate-900 text-slate-400 rounded-full">
                     {school.subscriptionPlan || 'Monthly'}
                   </span>
                 </div>
                 <h4 className="text-xs text-slate-500 uppercase font-bold tracking-widest">Revenue Impact</h4>
                 <p className="text-3xl font-display font-bold text-white mt-1">{formatCurrency(stats.revenue)}</p>
                 <div className="mt-4 pt-4 border-t border-slate-900 flex justify-between items-center">
                    <p className="text-xs text-slate-400">Renewal: {school.expiryDate ? formatDate(new Date(school.expiryDate)) : 'N/A'}</p>
                    <TrendingUp size={14} className="text-green-500" />
                 </div>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} className="glass-card border-l-4 border-l-emerald-600">
                 <div className="flex justify-between items-start mb-4">
                   <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                      <ShieldCheck size={20} />
                   </div>
                   <span className="text-[10px] font-bold uppercase py-0.5 px-2 bg-slate-900 text-slate-400 rounded-full">
                     {school.status}
                   </span>
                 </div>
                 <h4 className="text-xs text-slate-500 uppercase font-bold tracking-widest">Platform Integrity</h4>
                 <p className="text-3xl font-display font-bold text-white mt-1">Verified</p>
                 <div className="mt-4 pt-4 border-t border-slate-900 flex justify-between items-center text-xs text-slate-400">
                    <p>Onboarded: {school.onboardedAt ? formatDate(school.onboardedAt.toDate()) : 'May 2024'}</p>
                 </div>
              </motion.div>
           </div>

           <div className="glass-card">
              <h3 className="text-xl font-bold mb-6">Subscription Blueprint</h3>
              <div className="space-y-6">
                 <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-950 border border-slate-900">
                    <div>
                      <p className="font-bold">Current Tier</p>
                      <p className="text-xs text-slate-500 uppercase">{school.subscriptionPlan || 'Premium Yearly'}</p>
                    </div>
                    <div className="text-right">
                       <p className="font-mono text-blue-400">{formatCurrency(school.monthlyBill || 5000)}/mo</p>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                       <span className="text-slate-400">Storage Usage</span>
                       <span className="text-slate-200">2.4 GB / 10 GB</span>
                    </div>
                    <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                       <div className="h-full bg-blue-600 w-[24%]" />
                    </div>
                 </div>

                 <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button className="btn-primary w-full flex items-center justify-center gap-2">
                      <CreditCard size={18} /> Manage Billing
                    </button>
                    <button className="w-full py-3 rounded-xl bg-slate-900 border border-slate-800 text-sm font-bold hover:bg-slate-800 transition-all">
                      Lock Access
                    </button>
                 </div>
              </div>
           </div>
           </>
           )}
        </div>
      </div>
    </div>
  );
};
