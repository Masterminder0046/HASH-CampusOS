import React from 'react';
import { CheckCircle2, AlertTriangle, AlertOctagon, RefreshCw } from 'lucide-react';

export default function PreCheckBanner({ validation, onRecheck }) {
  if (!validation) return null;

  const { valid, errors, warnings, total_classes, total_allocations, total_staff } = validation;

  return (
    <div className={`p-4 rounded-2xl border transition-all ${
      valid
        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
        : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${valid ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
            {valid ? <CheckCircle2 className="w-5 h-5" /> : <AlertOctagon className="w-5 h-5" />}
          </div>
          <div>
            <h4 className="font-bold text-sm">
              {valid ? 'Feasibility Pre-Validation Passed' : 'Feasibility Bottlenecks Detected'}
            </h4>
            <p className="text-xs opacity-80">
              {valid
                ? `System verified ${total_classes} classes, ${total_staff} staff members, and ${total_allocations} subject bindings as mathematically feasible.`
                : 'Hard constraint solver cannot proceed until feasibility issues below are resolved.'}
            </p>
          </div>
        </div>

        <button
          onClick={onRecheck}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/60 hover:bg-slate-900 text-xs font-semibold border border-slate-700 transition-all shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Re-validate</span>
        </button>
      </div>

      {/* Error & Warning Lists */}
      {errors && errors.length > 0 && (
        <div className="mt-3 space-y-1 pt-3 border-t border-rose-500/20 text-xs">
          <span className="font-bold text-rose-400 block">Critical Errors (Must Fix):</span>
          {errors.map((err, idx) => (
            <div key={idx} className="flex items-center gap-1.5 text-rose-200">
              <span>•</span>
              <span>{err}</span>
            </div>
          ))}
        </div>
      )}

      {warnings && warnings.length > 0 && (
        <div className="mt-3 space-y-1 pt-3 border-t border-amber-500/20 text-xs">
          <span className="font-bold text-amber-400 block">Advisory Warnings:</span>
          {warnings.map((warn, idx) => (
            <div key={idx} className="flex items-center gap-1.5 text-amber-200">
              <span>•</span>
              <span>{warn}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
