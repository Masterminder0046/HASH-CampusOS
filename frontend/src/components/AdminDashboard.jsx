import React, { useState, useEffect } from 'react';
import api from '../api';
import { BarChart3, Users, AlertTriangle, CheckCircle2, ShieldCheck, Search, Filter } from 'lucide-react';

export default function AdminDashboard({ activeDraftId }) {
  const [masterData, setMasterData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [searchStaff, setSearchStaff] = useState('');

  useEffect(() => {
    fetchMasterGrid();
  }, [activeDraftId]);

  const fetchMasterGrid = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/dashboard/master-grid?draft_id=${activeDraftId || ''}`);
      setMasterData(res.data);
      if (res.data.days && res.data.days.length > 0) {
        setSelectedDay(res.data.days[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="glass-panel p-12 text-center text-brand-textMutedDark flex flex-col items-center justify-center space-y-4 min-h-[400px]">
        <div className="w-16 h-16 rounded-full bg-brand-bgDark flex items-center justify-center shadow-glow animate-pulse border border-brand-accent/20">
          <BarChart3 className="w-8 h-8 text-brand-accent" />
        </div>
        <p className="text-sm font-poppins font-medium">Analyzing Schedule Data...</p>
      </div>
    );
  }

  if (!masterData || !masterData.staff_matrix) {
    return (
      <div className="glass-panel p-12 text-center text-brand-textMutedDark flex flex-col items-center justify-center space-y-4 min-h-[400px]">
        <div className="w-16 h-16 rounded-full bg-brand-bgDark flex items-center justify-center border border-white/5">
          <AlertTriangle className="w-8 h-8 text-brand-textMutedDark opacity-50" />
        </div>
        <p className="text-sm font-poppins font-medium">No master schedule data available.</p>
        <p className="text-xs">Generate a timetable to view AI insights and occupancy.</p>
      </div>
    );
  }

  const { staff_matrix, days, periods_per_day, classes } = masterData;

  const totalCollisions = staff_matrix.reduce((acc, s) => acc + s.collision_count, 0);
  const filteredStaff = staff_matrix.filter(s =>
    s.staff_name.toLowerCase().includes(searchStaff.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Master Overview Header */}
      <div className="glass-panel p-6 flex flex-wrap items-center justify-between gap-6 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        <div className="relative z-10">
          <h2 className="text-xl font-poppins font-bold text-white flex items-center gap-2 mb-1">
            <BarChart3 className="w-5 h-5 text-brand-accent" />
            AI Department-Wide Insights
          </h2>
          <p className="text-sm text-brand-textMutedDark">Analyze faculty occupancy and identify structural conflicts.</p>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 relative z-10">
          <div className="px-5 py-3 rounded-card bg-brand-bgDark/50 border border-brand-borderDark flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-brand-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-brand-primary" />
            </div>
            <div>
              <span className="text-[11px] text-brand-textMutedDark uppercase font-semibold tracking-wider block">Total Faculty</span>
              <span className="text-lg font-mono font-bold text-white">{staff_matrix.length}</span>
            </div>
          </div>

          <div className={`px-5 py-3 rounded-card border flex items-center gap-4 ${
            totalCollisions === 0
              ? 'bg-brand-success/10 border-brand-success/20 text-brand-success'
              : 'bg-brand-danger/10 border-brand-danger/20 text-brand-danger'
          }`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              totalCollisions === 0 ? 'bg-brand-success/20' : 'bg-brand-danger/20'
            }`}>
              {totalCollisions === 0 ? <ShieldCheck className="w-5 h-5 text-brand-success" /> : <AlertTriangle className="w-5 h-5 text-brand-danger" />}
            </div>
            <div>
              <span className="text-[11px] uppercase font-semibold tracking-wider block">AI Conflict Radar</span>
              <span className="text-lg font-mono font-bold">{totalCollisions === 0 ? '0 Overlaps' : `${totalCollisions} Overlaps`}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Faculty Schedule Matrix */}
      <div className="glass-panel p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          
          {/* Day Selector */}
          <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1 bg-brand-bgDark/50 p-1 rounded-card border border-brand-borderDark">
            {days.map((d) => (
              <button
                key={d}
                onClick={() => setSelectedDay(d)}
                className={`px-4 py-2 rounded-btn text-xs font-semibold transition-all ${
                  selectedDay === d
                    ? 'bg-brand-cardDark text-white shadow-soft border border-white/5'
                    : 'text-brand-textMutedDark hover:text-white hover:bg-white/5'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          {/* Search Staff */}
          <div className="relative w-64">
            <Search className="w-4 h-4 text-brand-textMutedDark absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search faculty..."
              value={searchStaff}
              onChange={(e) => setSearchStaff(e.target.value)}
              className="modern-input pl-9"
            />
          </div>
        </div>

        {/* Matrix Table */}
        <div className="overflow-x-auto custom-scrollbar rounded-xl border border-brand-borderDark">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-brand-bgDark border-b border-brand-borderDark">
                <th className="p-4 font-poppins font-semibold text-brand-textMutedDark text-xs uppercase tracking-wider text-left w-56 sticky left-0 bg-brand-bgDark z-10 border-r border-brand-borderDark">
                  Faculty Member
                </th>
                {Array.from({ length: periods_per_day }).map((_, idx) => (
                  <th key={idx} className="p-4 font-poppins font-semibold text-brand-textMutedDark text-[10px] uppercase tracking-wider text-center border-l border-brand-borderDark/50">
                    Period {idx + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-brand-cardDark/50">
              {filteredStaff.map((staff) => {
                const daySchedule = staff.schedule[selectedDay] || {};
                return (
                  <tr key={staff.staff_id} className="border-b border-brand-borderDark hover:bg-white/5 transition-colors">
                    
                    {/* Staff info */}
                    <td className="p-4 sticky left-0 bg-brand-cardDark/95 backdrop-blur z-10 border-r border-brand-borderDark">
                      <div className="font-poppins font-medium text-white text-sm">{staff.staff_name}</div>
                      <div className="text-[11px] text-brand-textMutedDark mt-0.5">{staff.department_name}</div>
                    </td>

                    {/* Period slots */}
                    {Array.from({ length: periods_per_day }).map((_, idx) => {
                      const pNum = idx + 1;
                      const assignments = daySchedule[pNum] || [];
                      const isCollision = assignments.length > 1;
                      const isBusy = assignments.length === 1;

                      return (
                        <td
                          key={pNum}
                          className={`p-3 border-l border-brand-borderDark/50 text-center transition-all ${
                            isCollision
                              ? 'bg-brand-danger/20 border-brand-danger/30'
                              : isBusy
                              ? 'bg-brand-primary/10 border-brand-primary/20'
                              : 'bg-transparent'
                          }`}
                        >
                          {isCollision ? (
                            <div className="space-y-1.5 p-2 rounded-lg bg-brand-danger/10 border border-brand-danger/20 shadow-soft">
                              <div className="flex items-center justify-center gap-1">
                                <AlertTriangle className="w-3 h-3 text-brand-danger" />
                                <span className="font-bold text-brand-danger text-[10px] uppercase tracking-wider">Conflict ({assignments.length})</span>
                              </div>
                              {assignments.map((a, aIdx) => (
                                <div key={aIdx} className="text-[10px] text-brand-danger/90 font-medium">
                                  {a.class_name}: {a.subject_code}
                                </div>
                              ))}
                            </div>
                          ) : isBusy ? (
                            <div className="p-2 rounded-lg bg-brand-primary/5 border border-brand-primary/10 hover:border-brand-primary/30 transition-colors shadow-soft">
                              <span className="font-bold block text-white text-xs">{assignments[0].class_name}</span>
                              <span className="text-[10px] text-brand-accent font-medium block mt-0.5">{assignments[0].subject_code}</span>
                              <span className="text-[10px] text-brand-textMutedDark block mt-0.5 truncate max-w-[100px] mx-auto">{assignments[0].room_name}</span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center h-full min-h-[4rem]">
                              <span className="uppercase text-[10px] font-medium text-brand-textMutedDark/30">Free Slot</span>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
