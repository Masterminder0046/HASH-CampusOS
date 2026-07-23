import React, { useState, useEffect } from 'react';
import api from '../api';
import { Settings, Clock, Coffee, Plus, Trash2, CheckCircle2, Save } from 'lucide-react';

const ALL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function SetupWizard({ onNext }) {
  const [config, setConfig] = useState({
    institution_name: 'Imperial Institute of Engineering & Technology',
    working_days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    periods_per_day: 7,
    period_duration_mins: 50,
    start_time: '09:00',
    break_slots: [
      { name: "Tea Break", after_period: 2, duration_mins: 15 },
      { name: "Lunch Break", after_period: 4, duration_mins: 45 }
    ]
  });

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await api.get('/config');
      if (res.data) {
        setConfig(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleDay = (day) => {
    if (config.working_days.includes(day)) {
      if (config.working_days.length <= 1) return;
      setConfig({ ...config, working_days: config.working_days.filter(d => d !== day) });
    } else {
      setConfig({ ...config, working_days: [...config.working_days, day] });
    }
  };

  const handleAddBreak = () => {
    setConfig({
      ...config,
      break_slots: [
        ...config.break_slots,
        { name: "New Break", after_period: 3, duration_mins: 15 }
      ]
    });
  };

  const handleRemoveBreak = (idx) => {
    const updated = [...config.break_slots];
    updated.splice(idx, 1);
    setConfig({ ...config, break_slots: updated });
  };

  const handleBreakChange = (idx, field, val) => {
    const updated = [...config.break_slots];
    updated[idx][field] = field === 'after_period' || field === 'duration_mins' ? parseInt(val) || 0 : val;
    setConfig({ ...config, break_slots: updated });
  };

  const handleSave = async () => {
    setLoading(true);
    setMsg('');
    try {
      await api.put('/config', config);
      setMsg('Configuration saved successfully!');
      setTimeout(() => setMsg(''), 3000);
      if (onNext) onNext();
    } catch (err) {
      setMsg('Failed to save configuration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-400" />
            1. Institution & Schedule Setup
          </h2>
          <p className="text-sm text-slate-400">Configure institution parameters, working days, period counts, and break slots.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? 'Saving...' : 'Save & Continue'}</span>
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Institution Info & Working Days */}
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">Institution Details</h3>
          
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Institution Name</label>
            <input
              type="text"
              value={config.institution_name}
              onChange={(e) => setConfig({ ...config, institution_name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2">Working Days</label>
            <div className="grid grid-cols-3 gap-2">
              {ALL_DAYS.map((day) => {
                const selected = config.working_days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleToggleDay(day)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all text-center ${
                      selected
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold'
                        : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:border-slate-700'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Periods & Timings */}
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            Periods & Slot Configuration
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Periods Per Day</label>
              <input
                type="number"
                min="3"
                max="12"
                value={config.periods_per_day}
                onChange={(e) => setConfig({ ...config, periods_per_day: parseInt(e.target.value) || 7 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Period Duration (mins)</label>
              <input
                type="number"
                value={config.period_duration_mins}
                onChange={(e) => setConfig({ ...config, period_duration_mins: parseInt(e.target.value) || 50 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Day Start Time</label>
            <input
              type="time"
              value={config.start_time}
              onChange={(e) => setConfig({ ...config, start_time: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Break Time Slots */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Coffee className="w-4 h-4 text-amber-400" />
            Configured Break Time Slots
          </h3>
          <button
            type="button"
            onClick={handleAddBreak}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-semibold border border-cyan-500/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Break Slot</span>
          </button>
        </div>

        <div className="space-y-3">
          {config.break_slots.map((b, idx) => (
            <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <input
                type="text"
                value={b.name}
                onChange={(e) => handleBreakChange(idx, 'name', e.target.value)}
                placeholder="Break Name (e.g. Lunch Break)"
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
              />
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>After Period</span>
                <input
                  type="number"
                  min="1"
                  max={config.periods_per_day - 1}
                  value={b.after_period}
                  onChange={(e) => handleBreakChange(idx, 'after_period', e.target.value)}
                  className="w-16 px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs text-center"
                />
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Duration (mins)</span>
                <input
                  type="number"
                  value={b.duration_mins}
                  onChange={(e) => handleBreakChange(idx, 'duration_mins', e.target.value)}
                  className="w-20 px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs text-center"
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemoveBreak(idx)}
                className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
