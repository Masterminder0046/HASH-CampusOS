import React, { useState, useEffect } from 'react';
import api from '../api';
import { BookOpen, Plus, Trash2, Home, Beaker, Check, Edit2, X } from 'lucide-react';

export default function SubjectManager() {
  const [subjects, setSubjects] = useState([]);
  const [rooms, setRooms] = useState([]);

  // Subject Form
  const initialSubForm = { code: '', name: '', subject_type: 'theory', weekly_hours: 3, consecutive_periods: 1, preferred_room_type: 'theory' };
  const [subForm, setSubForm] = useState(initialSubForm);
  const [editingSubjectId, setEditingSubjectId] = useState(null);

  // Room Form
  const initialRoomForm = { name: '', building: 'Main Block', capacity: 60, room_type: 'theory' };
  const [roomForm, setRoomForm] = useState(initialRoomForm);
  const [editingRoomId, setEditingRoomId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sRes, rRes] = await Promise.all([
        api.get('/subjects'),
        api.get('/rooms')
      ]);
      setSubjects(sRes.data);
      setRooms(rRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!subForm.code || !subForm.name) return;
    try {
      if (editingSubjectId) {
        await api.put(`/subjects/${editingSubjectId}`, subForm);
        setEditingSubjectId(null);
      } else {
        await api.post('/subjects', subForm);
      }
      setSubForm(initialSubForm);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save subject.');
    }
  };

  const handleEditSubject = (s) => {
    setSubForm({
      code: s.code,
      name: s.name,
      subject_type: s.subject_type,
      weekly_hours: s.weekly_hours,
      consecutive_periods: s.consecutive_periods,
      preferred_room_type: s.preferred_room_type
    });
    setEditingSubjectId(s.id);
  };

  const handleCancelEditSubject = () => {
    setSubForm(initialSubForm);
    setEditingSubjectId(null);
  };

  const handleDeleteSubject = async (id) => {
    if (!confirm('Delete subject?')) return;
    try {
      await api.delete(`/subjects/${id}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete subject.');
    }
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (!roomForm.name) return;
    try {
      if (editingRoomId) {
        await api.put(`/rooms/${editingRoomId}`, roomForm);
        setEditingRoomId(null);
      } else {
        await api.post('/rooms', roomForm);
      }
      setRoomForm(initialRoomForm);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save room.');
    }
  };

  const handleEditRoom = (r) => {
    setRoomForm({
      name: r.name,
      building: r.building,
      capacity: r.capacity,
      room_type: r.room_type
    });
    setEditingRoomId(r.id);
  };

  const handleCancelEditRoom = () => {
    setRoomForm(initialRoomForm);
    setEditingRoomId(null);
  };

  const handleDeleteRoom = async (id) => {
    if (!confirm('Delete room?')) return;
    try {
      await api.delete(`/rooms/${id}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete room.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-poppins font-bold text-white flex items-center gap-2 mb-1">
          <BookOpen className="w-6 h-6 text-brand-accent" />
          Subjects & Infrastructure
        </h2>
        <p className="text-sm text-brand-textMutedDark">Configure subjects, type (Theory/Lab/Elective), continuous double-period lab requirements, and room inventory.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Subjects Panel */}
        <div className="glass-panel p-6 space-y-6">
          <h3 className="text-sm font-poppins font-semibold text-white uppercase tracking-wider flex items-center justify-between gap-2 border-b border-brand-borderDark pb-3">
            <span className="flex items-center gap-2">
              <Beaker className="w-4 h-4 text-brand-accent" />
              {editingSubjectId ? 'Edit Subject' : 'Add New Subject'}
            </span>
            {editingSubjectId && (
              <button onClick={handleCancelEditSubject} className="text-xs text-brand-danger hover:text-brand-danger/80 flex items-center gap-1 transition-colors">
                <X className="w-3 h-3" /> Cancel
              </button>
            )}
          </h3>

          <form onSubmit={handleAddSubject} className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1">
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Code</label>
                <input
                  type="text"
                  placeholder="CS101"
                  value={subForm.code}
                  onChange={(e) => setSubForm({ ...subForm, code: e.target.value })}
                  className="modern-input"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Subject Name</label>
                <input
                  type="text"
                  placeholder="Data Structures"
                  value={subForm.name}
                  onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
                  className="modern-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Type</label>
                <select
                  value={subForm.subject_type}
                  onChange={(e) => {
                    const t = e.target.value;
                    setSubForm({
                      ...subForm,
                      subject_type: t,
                      consecutive_periods: t === 'lab' ? 2 : 1,
                      preferred_room_type: t === 'lab' ? 'lab' : 'theory'
                    });
                  }}
                  className="modern-input"
                >
                  <option value="theory">Theory</option>
                  <option value="lab">Lab Session</option>
                  <option value="elective">Elective</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Weekly Hrs</label>
                <input
                  type="number"
                  value={subForm.weekly_hours}
                  onChange={(e) => setSubForm({ ...subForm, weekly_hours: parseInt(e.target.value) || 1 })}
                  className="modern-input"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Continuous Slots</label>
                <select
                  value={subForm.consecutive_periods}
                  onChange={(e) => setSubForm({ ...subForm, consecutive_periods: parseInt(e.target.value) || 1 })}
                  className="modern-input"
                >
                  <option value={1}>1 Period</option>
                  <option value={2}>2 Double Periods</option>
                  <option value={3}>3 Triple Periods</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="ai-btn w-full mt-2"
            >
              {editingSubjectId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{editingSubjectId ? 'Update Subject' : 'Add Subject'}</span>
            </button>
          </form>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
            {subjects.map((s) => (
              <div key={s.id} className="flex items-center justify-between p-4 rounded-xl bg-brand-bgDark/50 border border-brand-borderDark hover:bg-white/5 transition-colors group">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-sm text-white">{s.code}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                      s.subject_type === 'lab' ? 'bg-brand-accent/20 text-brand-accent' : 'bg-brand-primary/20 text-brand-primary'
                    }`}>
                      {s.subject_type} ({s.consecutive_periods}x)
                    </span>
                  </div>
                  <p className="text-xs text-brand-textMutedDark">{s.name} &bull; <span className="font-mono">{s.weekly_hours}</span> hrs/wk</p>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEditSubject(s)} className="p-2 rounded-lg text-brand-accent hover:bg-brand-accent/10 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDeleteSubject(s.id)} className="p-2 rounded-lg text-brand-danger hover:bg-brand-danger/10 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rooms Panel */}
        <div className="glass-panel p-6 space-y-6">
          <h3 className="text-sm font-poppins font-semibold text-white uppercase tracking-wider flex items-center justify-between gap-2 border-b border-brand-borderDark pb-3">
            <span className="flex items-center gap-2">
              <Home className="w-4 h-4 text-brand-primary" />
              {editingRoomId ? 'Edit Classroom/Lab' : 'Classroom & Lab Inventory'}
            </span>
            {editingRoomId && (
              <button onClick={handleCancelEditRoom} className="text-xs text-brand-danger hover:text-brand-danger/80 flex items-center gap-1 transition-colors">
                <X className="w-3 h-3" /> Cancel
              </button>
            )}
          </h3>

          <form onSubmit={handleAddRoom} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Room Name/No.</label>
                <input
                  type="text"
                  placeholder="LH-101 or CS Lab 1"
                  value={roomForm.name}
                  onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                  className="modern-input"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Building</label>
                <input
                  type="text"
                  placeholder="Main Block"
                  value={roomForm.building}
                  onChange={(e) => setRoomForm({ ...roomForm, building: e.target.value })}
                  className="modern-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Capacity</label>
                <input
                  type="number"
                  value={roomForm.capacity}
                  onChange={(e) => setRoomForm({ ...roomForm, capacity: parseInt(e.target.value) || 60 })}
                  className="modern-input"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Room Type</label>
                <select
                  value={roomForm.room_type}
                  onChange={(e) => setRoomForm({ ...roomForm, room_type: e.target.value })}
                  className="modern-input"
                >
                  <option value="theory">Lecture Hall (Theory)</option>
                  <option value="lab">Computer / Science Lab</option>
                  <option value="workshop">Workshop</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="ai-btn w-full mt-2"
            >
              {editingRoomId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{editingRoomId ? 'Update Room' : 'Add Room'}</span>
            </button>
          </form>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
            {rooms.map((r) => (
              <div key={r.id} className="flex items-center justify-between p-4 rounded-xl bg-brand-bgDark/50 border border-brand-borderDark hover:bg-white/5 transition-colors group">
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">{r.name}</h4>
                  <p className="text-xs text-brand-textMutedDark">
                    {r.building} &bull; Cap: <span className="font-mono">{r.capacity}</span> &bull; 
                    <span className="uppercase text-[10px] text-brand-primary font-bold ml-1">{r.room_type}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEditRoom(r)} className="p-2 rounded-lg text-brand-accent hover:bg-brand-accent/10 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDeleteRoom(r.id)} className="p-2 rounded-lg text-brand-danger hover:bg-brand-danger/10 transition-colors">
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
