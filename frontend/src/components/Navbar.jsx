import React from 'react';
import { Search, Bell, Sparkles, Upload, Settings } from 'lucide-react';

export default function Navbar({ onOpenBulkImport }) {
  return (
    <header className="sticky top-0 z-40 bg-brand-bgDark/80 backdrop-blur-xl border-b border-white/5 h-16">
      <div className="h-full px-8 flex items-center justify-between">
        
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-textMutedDark group-focus-within:text-brand-accent transition-colors" />
            <input 
              type="text" 
              placeholder="Search students, faculty, rooms..." 
              className="w-full bg-brand-cardDark/50 border border-brand-borderDark rounded-full pl-10 pr-4 py-2 text-sm text-brand-textMainDark placeholder-brand-textMutedDark focus:outline-none focus:ring-1 focus:ring-brand-accent/50 transition-all"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-brand-textMutedDark">⌘</kbd>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-brand-textMutedDark">K</kbd>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
            onClick={onOpenBulkImport}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-brand-textMutedDark hover:text-white text-xs font-semibold border border-white/5 transition-all"
          >
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline">Import Data</span>
          </button>
          
          <button className="ai-btn text-xs py-1.5 px-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>

          <div className="h-6 w-px bg-white/10 mx-1"></div>

          <button className="relative p-2 rounded-full hover:bg-white/5 text-brand-textMutedDark hover:text-white transition-all">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-danger shadow-[0_0_8px_rgba(239,68,68,0.6)]"></span>
          </button>

          <button className="p-2 rounded-full hover:bg-white/5 text-brand-textMutedDark hover:text-white transition-all">
            <Settings className="w-4 h-4" />
          </button>

          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-secondary to-brand-primary p-0.5 cursor-pointer">
            <div className="w-full h-full rounded-full bg-brand-bgDark border-2 border-transparent flex items-center justify-center overflow-hidden">
              <img src="https://ui-avatars.com/api/?name=Admin&background=0F172A&color=fff" alt="Profile" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
