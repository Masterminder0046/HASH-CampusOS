import React, { useState, useEffect } from 'react';
import api from '../api';
import { Users, Plus, Trash2, CalendarOff, Save, X, Check, Edit2 } from 'lucide-react';

export default function StaffManager() {
  const [staffList, setStaffList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [config, setConfig] = useState(null);

  const initialForm = {
    name: '',
    email: '',
    department_id: '',
    max_hours_per_week: 20,
    max_hours_per_day: 4
  };
  const [form, setForm] = useState(initialForm);
  const [editingStaffId, setEditingStaffId] = useState(null);

  // Modal for Unavailability Matrix
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [unavailabilities, setUnavailabilities] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sRes, dRes, cfgRes] = await Promise.all([
        api.get('/staff'),
        api.get('/classes/departments'),
        api.get('/config')
      ]);
      setStaffList(sRes.data);
      setDepartments(dRes.data);
      setConfig(cfgRes.data);
      if (dRes.data.length > 0 && !form.department_id) {
        setForm(prev => ({ ...prev, department_id: dRes.data[0].id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!form.name) return;
    try {
      if (editingStaffId) {
        await api.put(`/staff/${editingStaffId}`, form);
        setEditingStaffId(null);
      } else {
        await api.post('/staff', form);
      }
      setForm({ ...initialForm, department_id: departments[0]?.id || '' });
      fetchData();
    } catch (err) {
      alert('Failed to save staff member.');
    }
  };

  const handleEditStaff = (s) => {
    setForm({
      name: s.name,
      email: s.email,
      department_id: s.department_id,
      max_hours_per_week: s.max_hours_per_week,
      max_hours_per_day: s.max_hours_per_day
    });
    setEditingStaffId(s.id);
  };

  const handleCancelEdit = () => {
    setForm({ ...initialForm, department_id: departments[0]?.id || '' });
    setEditingStaffId(null);
  };

  const handleDeleteStaff = async (id) => {
    if (!confirm('Delete staff member?')) return;
    try {
      await api.delete(`/staff/${id}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete staff member.');
    }
  };

  const handleOpenUnavailability = (staff) => {
    setSelectedStaff(staff);
    setUnavailabilities(staff.unavailabilities || []);
  };

  const handleToggleSlot = (day, periodIndex) => {
    const exists = unavailabilities.some(u => u.day === day && u.period_index === periodIndex);
    if (exists) {
      setUnavailabilities(unavailabilities.filter(u => !(u.day === day && u.period_index === periodIndex)));
    } else {
      setUnavailabilities([...unavailabilities, { day, period_index: periodIndex }]);
    }
  };

  const handleSaveUnavailability = async () => {
    if (!selectedStaff) return;
    try {
      await api.put(`/staff/${selectedStaff.id}/unavailability`, unavailabilities);
      setSelectedStaff(null);
      fetchData();
    } catch (err) {
      alert('Failed to save unavailability matrix.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-poppins font-bold text-white flex items-center gap-2 mb-1">
          <Users className="w-6 h-6 text-brand-accent" />
          Staff & Availability Management
        </h2>
        <p className="text-sm text-brand-textMutedDark">Register faculty members, workload capacities, and block specific day/period unavailability slots.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Form Panel */}
        <div className="glass-panel p-6 space-y-6 md:col-span-1">
          <h3 className="text-sm font-poppins font-semibold text-white uppercase tracking-wider flex items-center justify-between border-b border-brand-borderDark pb-3">
            <span>{editingStaffId ? 'Edit Staff Member' : 'Add Staff Member'}</span>
            {editingStaffId && (
              <button onClick={handleCancelEdit} className="text-xs text-brand-danger hover:text-brand-danger/80 flex items-center gap-1 transition-colors">
                <X className="w-3 h-3" /> Cancel
              </button>
            )}
          </h3>
          
          <form onSubmit={handleAddStaff} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Dr. Alan Turing"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="modern-input"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Email (Optional)</label>
              <input
                type="email"
                placeholder="turing@college.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="modern-input"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Department</label>
              <select
                value={form.department_id}
                onChange={(e) => setForm({ ...form, department_id: e.target.value })}
                className="modern-input"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Max Hrs/Wk</label>
                <input
                  type="number"
                  value={form.max_hours_per_week}
                  onChange={(e) => setForm({ ...form, max_hours_per_week: parseInt(e.target.value) || 20 })}
                  className="modern-input"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Max Hrs/Day</label>
                <input
                  type="number"
                  value={form.max_hours_per_day}
                  onChange={(e) => setForm({ ...form, max_hours_per_day: parseInt(e.target.value) || 4 })}
                  className="modern-input"
                />
              </div>
            </div>

            <button
              type="submit"
              className="ai-btn w-full mt-2"
            >
              {editingStaffId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{editingStaffId ? 'Update Staff' : 'Add Staff'}</span>
            </button>
          </form>
        </div>

        {/* Staff Table */}
        <div className="glass-panel p-6 space-y-6 md:col-span-2">
          <h3 className="text-sm font-poppins font-semibold text-white uppercase tracking-wider border-b border-brand-borderDark pb-3">Registered Staff ({staffList.length})</h3>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto custom-scrollbar pr-2">
            {staffList.map((s) => (
              <div key={s.id} className="flex items-center justify-between p-4 rounded-xl bg-brand-bgDark/50 border border-brand-borderDark hover:bg-white/5 transition-colors group">
                <div>
                  <h4 className="text-sm font-bold text-white mb-0.5">{s.name}</h4>
                  <p className="text-xs text-brand-textMutedDark">{s.department_name} &bull; Max {s.max_hours_per_week} hrs/wk</p>
                  {s.unavailabilities && s.unavailabilities.length > 0 && (
                    <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] px-2 py-0.5 rounded bg-brand-danger/10 border border-brand-danger/20 text-brand-danger font-semibold">
                      <CalendarOff className="w-3 h-3" />
                      {s.unavailabilities.length} Unavailable Slot(s)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleOpenUnavailability(s)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-brand-accent text-xs font-semibold border border-brand-accent/20 transition-all"
                  >
                    <CalendarOff className="w-3.5 h-3.5" />
                    <span>Unavailability</span>
                  </button>
                  <button onClick={() => handleEditStaff(s)} className="p-2 rounded-lg text-brand-accent hover:bg-brand-accent/10 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteStaff(s.id)}
                    className="p-2 rounded-lg text-brand-danger hover:bg-brand-danger/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Unavailability Matrix Modal */}
      {selectedStaff && config && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-bgDark/80 backdrop-blur-md p-4">
          <div className="glass-panel p-8 max-w-3xl w-full space-y-6">
            <div className="flex items-center justify-between border-b border-brand-borderDark pb-4">
              <div>
                <h3 className="text-lg font-poppins font-bold text-white flex items-center gap-2 mb-1">
                  <CalendarOff className="w-5 h-5 text-brand-danger" />
                  Staff Unavailability Matrix — {selectedStaff.name}
                </h3>
                <p className="text-sm text-brand-textMutedDark">Click on any slot to toggle availability. Red slots are skipped by the timetable generator.</p>
              </div>
              <button onClick={() => setSelectedStaff(null)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-brand-textMutedDark hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Matrix Grid */}
            <div className="overflow-x-auto custom-scrollbar rounded-xl border border-brand-borderDark">
              <table className="w-full text-sm text-center border-collapse">
                <thead>
                  <tr className="bg-brand-bgDark border-b border-brand-borderDark">
                    <th className="p-3 font-poppins font-semibold text-brand-textMutedDark text-[11px] uppercase tracking-wider text-left border-r border-brand-borderDark w-32">Day / Period</th>
                    {Array.from({ length: config.periods_per_day }).map((_, idx) => (
                      <th key={idx} className="p-3 font-poppins font-semibold text-brand-textMutedDark text-[11px] uppercase tracking-wider border-l border-brand-borderDark/50">P{idx + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-brand-cardDark/50">
                  {config.working_days.map((day) => (
                    <tr key={day} className="border-b border-brand-borderDark last:border-b-0">
                      <td className="p-3 font-poppins font-semibold text-white border-r border-brand-borderDark text-left">{day}</td>
                      {Array.from({ length: config.periods_per_day }).map((_, idx) => {
                        const periodIdx = idx + 1;
                        const isUnavail = unavailabilities.some(u => u.day === day && u.period_index === periodIdx);
                        return (
                          <td
                            key={periodIdx}
                            onClick={() => handleToggleSlot(day, periodIdx)}
                            className={`p-3 border-l border-brand-borderDark/50 cursor-pointer select-none transition-all ${
                              isUnavail
                                ? 'bg-brand-danger/20 text-brand-danger font-bold'
                                : 'hover:bg-brand-primary/10 text-brand-textMutedDark hover:text-brand-primary'
                            }`}
                          >
                            {isUnavail ? 'UNAVAIL' : 'FREE'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-brand-borderDark">
              <button
                onClick={() => setSelectedStaff(null)}
                className="px-5 py-2.5 rounded-btn bg-white/5 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveUnavailability}
                className="ai-btn"
              >
                <Save className="w-4 h-4" />
                <span>Save Unavailability Matrix</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
