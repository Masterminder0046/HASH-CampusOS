import React, { useState, useEffect } from 'react';
import api from '../api';
import { Calendar, Plus, Trash2, CheckCircle2, UserCheck, AlertCircle, Edit2, Check, X } from 'lucide-react';

export default function AllocationManager() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [allocations, setAllocations] = useState([]);

  const initialForm = {
    class_id: '',
    subject_id: '',
    staff_id: '',
    room_id: '',
    extra_hours: 0
  };
  const [form, setForm] = useState(initialForm);
  const [editingAllocationId, setEditingAllocationId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [cRes, subRes, stRes, rRes, aRes] = await Promise.all([
        api.get('/classes'),
        api.get('/subjects'),
        api.get('/staff'),
        api.get('/rooms'),
        api.get('/allocations')
      ]);

      setClasses(cRes.data);
      setSubjects(subRes.data);
      setStaffList(stRes.data);
      setRooms(rRes.data);
      setAllocations(aRes.data);

      if (cRes.data.length > 0 && !form.class_id) setForm(prev => ({ ...prev, class_id: cRes.data[0].id }));
      if (subRes.data.length > 0 && !form.subject_id) setForm(prev => ({ ...prev, subject_id: subRes.data[0].id }));
      if (stRes.data.length > 0 && !form.staff_id) setForm(prev => ({ ...prev, staff_id: stRes.data[0].id }));
      if (rRes.data.length > 0 && !form.room_id) setForm(prev => ({ ...prev, room_id: rRes.data[0].id }));

    } catch (err) {
      console.error(err);
    }
  };

  const handleAddAllocation = async (e) => {
    e.preventDefault();
    if (!form.class_id || !form.subject_id || !form.staff_id) return;
    try {
      const payload = {
        class_id: parseInt(form.class_id),
        subject_id: parseInt(form.subject_id),
        staff_id: parseInt(form.staff_id),
        room_id: form.room_id ? parseInt(form.room_id) : null,
        extra_hours: parseInt(form.extra_hours) || 0
      };
      if (editingAllocationId) {
        await api.put(`/allocations/${editingAllocationId}`, payload);
        setEditingAllocationId(null);
      } else {
        await api.post('/allocations', payload);
      }
      fetchData(); // This will auto-select the first options again
    } catch (err) {
      alert('Failed to save subject allocation.');
    }
  };

  const handleEditAllocation = (a) => {
    setForm({
      class_id: a.class_id,
      subject_id: a.subject_id,
      staff_id: a.staff_id,
      room_id: a.room_id || '',
      extra_hours: a.extra_hours
    });
    setEditingAllocationId(a.id);
  };

  const handleCancelEdit = () => {
    setForm(initialForm);
    setEditingAllocationId(null);
    fetchData(); // Re-select default first options
  };

  const handleDeleteAllocation = async (id) => {
    try {
      await api.delete(`/allocations/${id}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete allocation.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-poppins font-bold text-white flex items-center gap-2 mb-1">
          <Calendar className="w-6 h-6 text-brand-accent" />
          Class Subject & Staff Allocation
        </h2>
        <p className="text-sm text-brand-textMutedDark">Bind Subjects, Staff Members, and Rooms to specific Year/Section class groups.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Form */}
        <div className="glass-panel p-6 space-y-6 md:col-span-1">
          <h3 className="text-sm font-poppins font-semibold text-white uppercase tracking-wider flex items-center justify-between border-b border-brand-borderDark pb-3">
            <span>{editingAllocationId ? 'Edit Allocation' : 'Create Allocation'}</span>
            {editingAllocationId && (
              <button onClick={handleCancelEdit} className="text-xs text-brand-danger hover:text-brand-danger/80 flex items-center gap-1 transition-colors">
                <X className="w-3 h-3" /> Cancel
              </button>
            )}
          </h3>

          <form onSubmit={handleAddAllocation} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Target Class</label>
              <select
                value={form.class_id}
                onChange={(e) => setForm({ ...form, class_id: e.target.value })}
                className="modern-input"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.year} - {c.department_name} (Sec {c.section})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Subject</label>
              <select
                value={form.subject_id}
                onChange={(e) => setForm({ ...form, subject_id: e.target.value })}
                className="modern-input"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.code} - {s.name} ({s.weekly_hours} hrs)</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Assigned Faculty / Staff</label>
              <select
                value={form.staff_id}
                onChange={(e) => setForm({ ...form, staff_id: e.target.value })}
                className="modern-input"
              >
                {staffList.map((st) => (
                  <option key={st.id} value={st.id}>{st.name} ({st.department_name})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Preferred / Allocated Room</label>
              <select
                value={form.room_id}
                onChange={(e) => setForm({ ...form, room_id: e.target.value })}
                className="modern-input"
              >
                <option value="">Auto-Assign Room</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>{r.name} ({r.room_type})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Extra / Revision Hours</label>
              <input
                type="number"
                min="0"
                value={form.extra_hours}
                onChange={(e) => setForm({ ...form, extra_hours: parseInt(e.target.value) || 0 })}
                className="modern-input"
              />
            </div>

            <button
              type="submit"
              className="ai-btn w-full mt-2"
            >
              {editingAllocationId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{editingAllocationId ? 'Update Allocation' : 'Bind Allocation'}</span>
            </button>
          </form>
        </div>

        {/* List of Allocations */}
        <div className="glass-panel p-6 space-y-6 md:col-span-2">
          <h3 className="text-sm font-poppins font-semibold text-white uppercase tracking-wider border-b border-brand-borderDark pb-3">Active Subject Allocations ({allocations.length})</h3>

          <div className="space-y-2.5 max-h-[480px] overflow-y-auto custom-scrollbar pr-2">
            {allocations.map((a) => (
              <div key={a.id} className="flex items-center justify-between p-4 rounded-xl bg-brand-bgDark/50 border border-brand-borderDark hover:bg-white/5 transition-colors group">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{a.class_name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider bg-brand-primary/20 text-brand-primary">{a.subject_code}</span>
                    {a.subject_type === 'lab' && (
                      <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider bg-brand-accent/20 text-brand-accent">LAB</span>
                    )}
                  </div>
                  <p className="text-xs text-brand-textMutedDark">{a.subject_name}</p>
                  <div className="flex items-center gap-4 text-[11px] text-brand-textMutedDark font-semibold">
                    <span className="flex items-center gap-1.5"><UserCheck className="w-3.5 h-3.5 text-brand-accent" /> {a.staff_name}</span>
                    <span>Room: {a.room_name || 'Auto'}</span>
                    <span>Hrs: <span className="font-mono">{a.weekly_hours + a.extra_hours}</span>/wk</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEditAllocation(a)} className="p-2 rounded-lg text-brand-accent hover:bg-brand-accent/10 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDeleteAllocation(a.id)} className="p-2 rounded-lg text-brand-danger hover:bg-brand-danger/10 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
