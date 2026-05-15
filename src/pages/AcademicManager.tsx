import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Layers, 
  Hash, 
  Users, 
  Edit2, 
  Trash2,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const AcademicManager: React.FC = () => {
  const [classes] = useState([
    { id: '1', name: 'Class 1', sections: ['A', 'B'], students: 45 },
    { id: '2', name: 'Class 2', sections: ['A', 'B', 'C'], students: 62 },
    { id: '3', name: 'Class 3', sections: ['A'], students: 28 },
    { id: '4', name: 'Class 10', sections: ['A', 'B'], students: 35 },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold">Academic Management</h1>
          <p className="text-slate-400">Manage classes, sections, and classroom allocations.</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          <span>New Class</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card bg-blue-600/10 border-blue-500/20">
          <Layers className="text-blue-400 mb-2" size={24} />
          <h4 className="text-2xl font-bold">12</h4>
          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Total Classes</p>
        </div>
        <div className="glass-card bg-purple-600/10 border-purple-500/20">
          <Hash className="text-purple-400 mb-2" size={24} />
          <h4 className="text-2xl font-bold">34</h4>
          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Active Sections</p>
        </div>
        <div className="glass-card bg-emerald-600/10 border-emerald-500/20">
          <Users className="text-emerald-400 mb-2" size={24} />
          <h4 className="text-2xl font-bold">450</h4>
          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Total capacity</p>
        </div>
        <div className="glass-card bg-orange-600/10 border-orange-500/20">
          <BookOpen className="text-orange-400 mb-2" size={24} />
          <h4 className="text-2xl font-bold">85%</h4>
          <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Occupancy Rate</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xl font-bold px-1">Institutional Classes</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {classes.map((cls) => (
              <motion.div
                key={cls.id}
                whileHover={{ scale: 1.02 }}
                className="glass-card hover:border-blue-500/30 transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <BookOpen size={20} />
                  </div>
                  <div className="flex gap-2">
                    <button className="p-1.5 rounded-lg text-slate-600 hover:text-blue-400 hover:bg-blue-500/10"><Edit2 size={14} /></button>
                    <button className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10"><Trash2 size={14} /></button>
                  </div>
                </div>
                
                <h4 className="text-2xl font-bold mb-1">{cls.name}</h4>
                <div className="flex items-center gap-2 mb-4">
                  {cls.sections.map(s => (
                    <span key={s} className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 text-[10px] font-bold">SECTION {s}</span>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-slate-900">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Users size={14} />
                    <span>{cls.students} Enrolled</span>
                  </div>
                  <ChevronRight size={16} className="text-slate-700 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="glass-card">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">Quick Actions</h3>
          </div>
          <div className="space-y-4">
            <button className="w-full flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-900 hover:border-slate-700 transition-all group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-600/10 flex items-center justify-center text-blue-400"><Plus size={18} /></div>
                <span className="font-medium">Add Section</span>
              </div>
            </button>
            <button className="w-full flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-600/10 flex items-center justify-center text-purple-400"><BookOpen size={18} /></div>
                <span className="font-medium">Assign Teachers</span>
              </div>
            </button>
            <button className="w-full flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-600/10 flex items-center justify-center text-emerald-400"><Layers size={18} /></div>
                <span className="font-medium">Curriculum View</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
