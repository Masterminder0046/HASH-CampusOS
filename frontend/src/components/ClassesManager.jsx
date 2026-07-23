import React, { useState, useEffect } from 'react';
import api from '../api';
import { Layers, Plus, Trash2, Building, GraduationCap, Edit2, Check, X } from 'lucide-react';

export default function ClassesManager() {
  const [departments, setDepartments] = useState([]);
  const [classes, setClasses] = useState([]);

  // Dept Form
  const initialDeptForm = { name: '', code: '' };
  const [deptForm, setDeptForm] = useState(initialDeptForm);
  const [editingDeptId, setEditingDeptId] = useState(null);

  // Class Form
  const initialClassForm = { department_id: '', year: '1st Year', section: 'A', semester: 'Sem 1' };
  const [classForm, setClassForm] = useState(initialClassForm);
  const [editingClassId, setEditingClassId] = useState(null);

  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [dRes, cRes] = await Promise.all([
        api.get('/classes/departments'),
        api.get('/classes')
      ]);
      setDepartments(dRes.data);
      setClasses(cRes.data);
      if (dRes.data.length > 0 && !classForm.department_id) {
        setClassForm(prev => ({ ...prev, department_id: dRes.data[0].id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddDept = async (e) => {
    e.preventDefault();
    if (!deptForm.name || !deptForm.code) return;
    try {
      if (editingDeptId) {
        await api.put(`/classes/departments/${editingDeptId}`, deptForm);
        setEditingDeptId(null);
        setMsg('Department updated successfully.');
      } else {
        await api.post('/classes/departments', deptForm);
        setMsg('Department added successfully.');
      }
      setDeptForm(initialDeptForm);
      fetchData();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.response?.data?.detail || 'Error saving department.');
    }
  };

  const handleEditDept = (d) => {
    setDeptForm({ name: d.name, code: d.code });
    setEditingDeptId(d.id);
  };

  const handleCancelEditDept = () => {
    setDeptForm(initialDeptForm);
    setEditingDeptId(null);
  };

  const handleDeleteDept = async (id) => {
    if (!confirm('Are you sure you want to delete this department?')) return;
    try {
      await api.delete(`/classes/departments/${id}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete department.');
    }
  };

  const handleAddClass = async (e) => {
    e.preventDefault();
    if (!classForm.department_id || !classForm.year || !classForm.section) return;
    try {
      if (editingClassId) {
        await api.put(`/classes/${editingClassId}`, classForm);
        setEditingClassId(null);
        setMsg('Class updated successfully.');
      } else {
        await api.post('/classes', classForm);
        setMsg('Class created successfully.');
      }
      setClassForm({ ...initialClassForm, department_id: departments[0]?.id || '' });
      fetchData();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.response?.data?.detail || 'Error saving class.');
    }
  };

  const handleEditClass = (c) => {
    setClassForm({
      department_id: c.department_id,
      year: c.year,
      section: c.section,
      semester: c.semester
    });
    setEditingClassId(c.id);
  };

  const handleCancelEditClass = () => {
    setClassForm({ ...initialClassForm, department_id: departments[0]?.id || '' });
    setEditingClassId(null);
  };

  const handleDeleteClass = async (id) => {
    if (!confirm('Delete this academic class?')) return;
    try {
      await api.delete(`/classes/${id}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete class.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-poppins font-bold text-white flex items-center gap-2 mb-1">
          <Layers className="w-6 h-6 text-brand-accent" />
          Departments & Academic Classes
        </h2>
        <p className="text-sm text-brand-textMutedDark">Define academic departments, year levels (e.g. 1st Yr to 4th Yr), and section groups.</p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-brand-primary/10 border border-brand-primary/30 text-brand-primary text-sm font-semibold">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Departments Panel */}
        <div className="glass-panel p-6 space-y-6">
          <h3 className="text-sm font-poppins font-semibold text-white uppercase tracking-wider flex items-center justify-between gap-2 border-b border-brand-borderDark pb-3">
            <span className="flex items-center gap-2">
              <Building className="w-4 h-4 text-brand-primary" />
              {editingDeptId ? 'Edit Department' : 'Academic Departments'}
            </span>
            {editingDeptId && (
              <button onClick={handleCancelEditDept} className="text-xs text-brand-danger hover:text-brand-danger/80 flex items-center gap-1 transition-colors">
                <X className="w-3 h-3" /> Cancel
              </button>
            )}
          </h3>

          <form onSubmit={handleAddDept} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Department Full Name</label>
              <input
                type="text"
                placeholder="e.g. Computer Science & Engineering"
                value={deptForm.name}
                onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                className="modern-input"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Dept Code</label>
              <input
                type="text"
                placeholder="e.g. CSE"
                value={deptForm.code}
                onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                className="modern-input"
              />
            </div>
            <button
              type="submit"
              className="ai-btn w-full mt-2"
            >
              {editingDeptId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{editingDeptId ? 'Update Department' : 'Add Department'}</span>
            </button>
          </form>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
            {departments.map((d) => (
              <div key={d.id} className="flex items-center justify-between p-4 rounded-xl bg-brand-bgDark/50 border border-brand-borderDark hover:bg-white/5 transition-colors group">
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">{d.name}</h4>
                  <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider bg-brand-primary/20 text-brand-primary">{d.code}</span>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEditDept(d)}
                    className="p-2 rounded-lg text-brand-accent hover:bg-brand-accent/10 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteDept(d.id)}
                    className="p-2 rounded-lg text-brand-danger hover:bg-brand-danger/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Academic Classes Panel */}
        <div className="glass-panel p-6 space-y-6">
          <h3 className="text-sm font-poppins font-semibold text-white uppercase tracking-wider flex items-center justify-between gap-2 border-b border-brand-borderDark pb-3">
            <span className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-brand-accent" />
              {editingClassId ? 'Edit Class Section' : 'Class Sections (Year & Section)'}
            </span>
            {editingClassId && (
              <button onClick={handleCancelEditClass} className="text-xs text-brand-danger hover:text-brand-danger/80 flex items-center gap-1 transition-colors">
                <X className="w-3 h-3" /> Cancel
              </button>
            )}
          </h3>

          <form onSubmit={handleAddClass} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Select Department</label>
              <select
                value={classForm.department_id}
                onChange={(e) => setClassForm({ ...classForm, department_id: e.target.value })}
                className="modern-input"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Year</label>
                <select
                  value={classForm.year}
                  onChange={(e) => setClassForm({ ...classForm, year: e.target.value })}
                  className="modern-input"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Section</label>
                <input
                  type="text"
                  placeholder="A, B, C"
                  value={classForm.section}
                  onChange={(e) => setClassForm({ ...classForm, section: e.target.value })}
                  className="modern-input"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Semester</label>
                <input
                  type="text"
                  placeholder="Sem 1"
                  value={classForm.semester}
                  onChange={(e) => setClassForm({ ...classForm, semester: e.target.value })}
                  className="modern-input"
                />
              </div>
            </div>

            <button
              type="submit"
              className="ai-btn w-full mt-2"
            >
              {editingClassId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{editingClassId ? 'Update Class Section' : 'Create Class Section'}</span>
            </button>
          </form>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
            {classes.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-4 rounded-xl bg-brand-bgDark/50 border border-brand-borderDark hover:bg-white/5 transition-colors group">
                <div>
                  <h4 className="text-sm font-bold text-white mb-0.5">{c.year} - Sec {c.section}</h4>
                  <p className="text-[11px] text-brand-textMutedDark font-semibold">{c.department_name} &bull; {c.semester}</p>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEditClass(c)}
                    className="p-2 rounded-lg text-brand-accent hover:bg-brand-accent/10 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteClass(c.id)}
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
    </div>
  );
}
