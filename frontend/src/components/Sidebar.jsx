import React from 'react';
import { LayoutDashboard, Calendar, CalendarDays, Users, GraduationCap, Building2, BookOpen, BarChart3, Bell, FileText, Settings, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Sidebar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'generator', label: 'AI Scheduler', icon: Calendar },
    { id: 'allocations', label: 'Timetable', icon: CalendarDays },
    { id: 'staff', label: 'Faculty', icon: Users },
    { id: 'students', label: 'Students', icon: GraduationCap },
    { id: 'classes', label: 'Departments', icon: Building2 },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'setup', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 h-screen sticky top-0 flex flex-col bg-brand-cardDark/40 backdrop-blur-3xl border-r border-white/5">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-ai-gradient flex items-center justify-center shadow-glow">
          <Calendar className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="font-poppins font-bold text-lg text-white leading-tight">HASH CampusOS</h1>
          <p className="text-[10px] font-mono text-brand-accent uppercase tracking-wider">AI Powered</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto custom-scrollbar">
        <p className="px-3 text-xs font-semibold text-brand-textMutedDark uppercase tracking-wider mb-2 mt-4">Main Menu</p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative ${
                isActive 
                  ? 'text-white' 
                  : 'text-brand-textMutedDark hover:text-white hover:bg-white/5'
              }`}
            >
              {isActive && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute inset-0 bg-brand-primary/20 border border-brand-primary/30 rounded-xl"
                  initial={false}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className={`w-4 h-4 relative z-10 ${isActive ? 'text-brand-accent' : ''}`} />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-brand-textMutedDark hover:text-white hover:bg-white/5 transition-all">
          <User className="w-4 h-4" />
          <span>Admin Profile</span>
        </button>
      </div>
    </aside>
  );
}
