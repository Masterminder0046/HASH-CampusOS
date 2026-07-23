import React from 'react';
import { Layers, CheckCircle, Sparkles, Award } from 'lucide-react';

export default function DraftSelector({ drafts, activeDraftId, onSelectDraft }) {
  if (!drafts || drafts.length === 0) return null;

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Auto-Generated Draft Timetable Variants ({drafts.length} Drafts)
          </h3>
          <p className="text-xs text-slate-400">Select the draft variant that best aligns with your institution's operational preferences.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {drafts.map((d) => {
          const isActive = d.id === activeDraftId;
          return (
            <div
              key={d.id}
              onClick={() => onSelectDraft(d.id)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-3 ${
                isActive
                  ? 'bg-gradient-to-b from-cyan-500/20 to-slate-900 border-cyan-400 shadow-lg shadow-cyan-500/15 ring-2 ring-cyan-500/50'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                  isActive ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-300'
                }`}>
                  {d.name}
                </span>
                {isActive && (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-cyan-400">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Active
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">{d.description}</p>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                <span className="text-slate-400 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  Load Balance:
                </span>
                <span className="font-bold text-white">{d.balance_score}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
