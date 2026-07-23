import React, { useState, useEffect } from 'react';
import api from '../api';
import { 
  Grid, FileText, Download, Printer, Edit3, AlertCircle, CheckCircle2, 
  User, Home, X, Copy, Move, ArrowRightLeft, Sparkles, Layers 
} from 'lucide-react';

export default function TimetableGrid({ classes, activeDraft, config, onGridUpdate }) {
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  const [editingCell, setEditingCell] = useState(null);

  // Drag & Drop / Action Mode State
  const [dragMode, setDragMode] = useState('swap'); // 'swap' or 'duplicate'
  const [draggedCell, setDraggedCell] = useState(null);
  const [dragOverKey, setDragOverKey] = useState(null);

  // Dropdown lists for cell editor
  const [subjects, setSubjects] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [rooms, setRooms] = useState([]);

  // Form for Cell Edit
  const [cellForm, setCellForm] = useState({
    subject_id: '',
    staff_id: '',
    room_id: ''
  });

  // Duplicate Target Modal State
  const [duplicatingCell, setDuplicatingCell] = useState(null);
  const [dupTarget, setDupTarget] = useState({ day: '', period_index: 1 });

  const [conflictWarning, setConflictWarning] = useState([]);

  useEffect(() => {
    if (classes.length > 0 && !selectedClassId) {
      setSelectedClassId(classes[0].id);
    }
    fetchDropdowns();
  }, [classes]);

  const fetchDropdowns = async () => {
    try {
      const [subRes, stRes, rRes] = await Promise.all([
        api.get('/subjects'),
        api.get('/staff'),
        api.get('/rooms')
      ]);
      setSubjects(subRes.data);
      setStaffList(stRes.data);
      setRooms(rRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!activeDraft || !config) {
    return (
      <div className="glass-panel p-12 text-center text-brand-textMutedDark space-y-4">
        <Grid className="w-12 h-12 mx-auto text-brand-textMuted/50 animate-pulse" />
        <h3 className="text-lg font-poppins font-bold text-white">No Timetable Draft Available</h3>
        <p className="text-sm">Click "Run Timetable Engine" in the generator tab to create conflict-free drafts.</p>
      </div>
    );
  }

  const selectedClass = classes.find(c => c.id === parseInt(selectedClassId)) || classes[0];
  const gridData = activeDraft.grid_data || [];
  const classGrid = gridData.filter(item => item.class_id === parseInt(selectedClassId));

  // Map by (day, period_index)
  const gridMap = {};
  classGrid.forEach(item => {
    gridMap[`${item.day}_${item.period_index}`] = item;
  });

  const days = config.working_days || ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const periodsCount = config.periods_per_day || 7;
  const breakSlots = config.break_slots || [];

  // Drag & Drop Handlers
  const handleDragStart = (e, day, periodIndex, item) => {
    if (!item || item.subject_code === 'FREE') return;
    setDraggedCell({ day, period_index: periodIndex, item });
    e.dataTransfer.effectAllowed = dragMode === 'duplicate' ? 'copy' : 'move';
    e.dataTransfer.setData('text/plain', JSON.stringify({ day, periodIndex }));
  };

  const handleDragOver = (e, key) => {
    e.preventDefault();
    if (dragOverKey !== key) {
      setDragOverKey(key);
    }
  };

  const handleDragLeave = () => {
    setDragOverKey(null);
  };

  const handleDrop = async (e, targetDay, targetPeriod) => {
    e.preventDefault();
    setDragOverKey(null);
    if (!draggedCell) return;

    const sourceDay = draggedCell.day;
    const sourcePeriod = draggedCell.period_index;

    if (sourceDay === targetDay && sourcePeriod === targetPeriod) {
      setDraggedCell(null);
      return;
    }

    try {
      if (dragMode === 'duplicate') {
        const res = await api.post('/timetable/cell-duplicate', {
          draft_id: activeDraft.id,
          class_id: parseInt(selectedClassId),
          source_day: sourceDay,
          source_period: sourcePeriod,
          target_day: targetDay,
          target_period: targetPeriod
        });
        if (res.data.conflicts && res.data.conflicts.length > 0) {
          setConflictWarning(res.data.conflicts);
        } else {
          setConflictWarning([]);
        }
      } else {
        const res = await api.post('/timetable/cell-swap', {
          draft_id: activeDraft.id,
          class_id: parseInt(selectedClassId),
          source_day: sourceDay,
          source_period: sourcePeriod,
          target_day: targetDay,
          target_period: targetPeriod
        });
        if (res.data.conflicts && res.data.conflicts.length > 0) {
          setConflictWarning(res.data.conflicts);
        } else {
          setConflictWarning([]);
        }
      }
      if (onGridUpdate) onGridUpdate();
    } catch (err) {
      alert('Failed to update slot position.');
    } finally {
      setDraggedCell(null);
    }
  };

  // Cell Click Handlers
  const handleCellClick = (item, day, periodIndex) => {
    setEditingCell({
      day,
      period_index: periodIndex,
      current: item
    });
    setCellForm({
      subject_id: item?.subject_id || '',
      staff_id: item?.staff_id || '',
      room_id: item?.room_id || ''
    });
    setConflictWarning([]);
  };

  const handleSaveCellEdit = async () => {
    if (!editingCell) return;
    try {
      const res = await api.post('/timetable/cell-edit', {
        draft_id: activeDraft.id,
        class_id: parseInt(selectedClassId),
        day: editingCell.day,
        period_index: editingCell.period_index,
        subject_id: cellForm.subject_id ? parseInt(cellForm.subject_id) : null,
        staff_id: cellForm.staff_id ? parseInt(cellForm.staff_id) : null,
        room_id: cellForm.room_id ? parseInt(cellForm.room_id) : null
      });

      if (res.data.conflicts && res.data.conflicts.length > 0) {
        setConflictWarning(res.data.conflicts);
      } else {
        setEditingCell(null);
        if (onGridUpdate) onGridUpdate();
      }
    } catch (err) {
      alert('Failed to save cell edit.');
    }
  };

  // Open Duplicate Modal for cell
  const handleOpenDuplicateModal = (item, day, periodIndex) => {
    setEditingCell(null);
    setDuplicatingCell({ day, period_index: periodIndex, item });
    setDupTarget({ day: days[0], period_index: 1 });
  };

  const handleConfirmDuplicate = async () => {
    if (!duplicatingCell) return;
    try {
      const res = await api.post('/timetable/cell-duplicate', {
        draft_id: activeDraft.id,
        class_id: parseInt(selectedClassId),
        source_day: duplicatingCell.day,
        source_period: duplicatingCell.period_index,
        target_day: dupTarget.day,
        target_period: parseInt(dupTarget.period_index)
      });
      if (res.data.conflicts && res.data.conflicts.length > 0) {
        setConflictWarning(res.data.conflicts);
      } else {
        setDuplicatingCell(null);
        setConflictWarning([]);
        if (onGridUpdate) onGridUpdate();
      }
    } catch (err) {
      alert('Failed to duplicate slot.');
    }
  };

  const handleExportDocx = () => {
    window.open(`http://127.0.0.1:8000/api/io/export/docx/${selectedClassId}?draft_id=${activeDraft.id}`, '_blank');
  };

  const handleExportPdf = () => {
    window.open(`http://127.0.0.1:8000/api/io/export/pdf/${selectedClassId}?draft_id=${activeDraft.id}`, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Header Controls */}
      {/* Header Controls */}
      <div className="glass-panel p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-poppins font-bold text-white flex items-center gap-2 mb-1">
              <Grid className="w-6 h-6 text-brand-accent" />
              Class Timetable Grid — {selectedClass ? `${selectedClass.year} (${selectedClass.section})` : ''}
            </h2>
            <p className="text-sm text-brand-textMutedDark">Drag and drop cells to swap or duplicate subjects. Click any cell to edit details directly.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Class Select */}
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="modern-input max-w-[200px]"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.year} - {c.department_name} (Sec {c.section})
                </option>
              ))}
            </select>

            {/* Export Actions */}
            <button onClick={handleExportDocx} className="flex items-center gap-1.5 px-4 py-2.5 rounded-btn bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-sm font-semibold transition-colors border border-blue-600/30">
              <FileText className="w-4 h-4" />
              <span>Word (.docx)</span>
            </button>

            <button onClick={handleExportPdf} className="flex items-center gap-1.5 px-4 py-2.5 rounded-btn bg-rose-600/20 text-rose-400 hover:bg-rose-600/30 text-sm font-semibold transition-colors border border-rose-600/30">
              <Download className="w-4 h-4" />
              <span>PDF (.pdf)</span>
            </button>

            <button onClick={handlePrint} className="flex items-center gap-1.5 px-4 py-2.5 rounded-btn bg-white/5 hover:bg-white/10 text-white text-sm font-semibold border border-brand-borderDark transition-colors">
              <Printer className="w-4 h-4" />
              <span>Print View</span>
            </button>
          </div>
        </div>

        {/* Drag Mode Selector & Quick Action Bar */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-brand-bgDark/50 border border-brand-borderDark text-sm">
          <div className="flex items-center gap-4">
            <span className="text-brand-textMutedDark font-poppins font-semibold flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-brand-accent" /> Drag & Drop Mode:
            </span>
            
            <button
              onClick={() => setDragMode('swap')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-bold transition-all ${
                dragMode === 'swap'
                  ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/25'
                  : 'bg-white/5 text-brand-textMuted hover:text-white'
              }`}
            >
              <ArrowRightLeft className="w-4 h-4" />
              <span>Move & Swap</span>
            </button>

            <button
              onClick={() => setDragMode('duplicate')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-bold transition-all ${
                dragMode === 'duplicate'
                  ? 'bg-brand-warning text-brand-bgDark shadow-lg shadow-brand-warning/25'
                  : 'bg-white/5 text-brand-textMuted hover:text-white'
              }`}
            >
              <Copy className="w-4 h-4" />
              <span>Duplicate Slot</span>
            </button>
          </div>

          <span className="text-brand-textMuted text-xs font-medium">
            {dragMode === 'swap' ? '💡 Drag a cell onto another slot to swap positions.' : '✨ Drag a cell onto another slot to duplicate its data.'}
          </span>
        </div>
      </div>

      {/* Collision Alerts Banner */}
      {conflictWarning.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-rose-400">
            <AlertCircle className="w-4 h-4" /> Schedule Collision Detected:
          </div>
          {conflictWarning.map((c, idx) => (
            <p key={idx}>• {c}</p>
          ))}
        </div>
      )}

      {/* Grid Container */}
      {/* Grid Container */}
      <div className="glass-panel p-6 overflow-x-auto custom-scrollbar">
        <table className="w-full text-sm border-collapse border border-brand-borderDark rounded-xl overflow-hidden shadow-sm">
          <thead>
            <tr className="bg-brand-bgDark border-b border-brand-borderDark">
              <th className="p-4 border-r border-brand-borderDark font-poppins font-semibold text-brand-textMutedDark uppercase text-xs w-32 text-left tracking-wider">Day / Period</th>
              {Array.from({ length: periodsCount }).map((_, idx) => {
                const pNum = idx + 1;
                const breakInfo = breakSlots.find(b => b.after_period === pNum - 1 && pNum > 1);
                return (
                  <React.Fragment key={pNum}>
                    {breakInfo && (
                      <th className="p-2 bg-brand-warning/10 border-l border-brand-borderDark text-brand-warning font-bold text-[10px] w-12 text-center uppercase tracking-widest">
                        {breakInfo.name}
                      </th>
                    )}
                    <th className="p-4 border-l border-brand-borderDark/50 font-poppins font-semibold text-brand-textMutedDark uppercase text-xs text-center tracking-wider min-w-[120px]">
                      Period {pNum}
                    </th>
                  </React.Fragment>
                );
              })}
            </tr>
          </thead>
          <tbody className="bg-brand-cardDark/30">
            {days.map((day) => (
              <tr key={day} className="border-b border-brand-borderDark last:border-b-0">
                
                {/* Day Label */}
                <td className="p-4 font-poppins font-semibold text-white border-r border-brand-borderDark text-left align-middle">
                  {day}
                </td>

                {/* Periods */}
                {Array.from({ length: periodsCount }).map((_, idx) => {
                  const pNum = idx + 1;
                  const item = gridMap[`${day}_${pNum}`];
                  const isFree = !item || item.subject_code === 'FREE';
                  const isLab = item?.subject_type === 'lab';
                  const isElective = item?.subject_type === 'elective';
                  const breakInfo = breakSlots.find(b => b.after_period === pNum - 1 && pNum > 1);

                  const cellKey = `${day}_${pNum}`;
                  const isOver = dragOverKey === cellKey;
                  const isDraggingThis = draggedCell && draggedCell.day === day && draggedCell.period_index === pNum;

                  return (
                    <React.Fragment key={pNum}>
                      {/* Break Slot Separator */}
                      {breakInfo && (
                        <td className="p-2 bg-brand-warning/5 border-l border-brand-borderDark text-brand-warning/70 font-bold text-[10px] text-center align-middle" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
                          BREAK
                        </td>
                      )}

                      {/* Period Cell */}
                      <td
                        draggable={!isFree}
                        onDragStart={(e) => handleDragStart(e, day, pNum, item)}
                        onDragOver={(e) => handleDragOver(e, cellKey)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, day, pNum)}
                        onClick={() => handleCellClick(item, day, pNum)}
                        className={`p-3 border-l border-brand-borderDark/50 text-center cursor-pointer transition-all ${
                          isDraggingThis
                            ? 'opacity-40 border-brand-primary/50'
                            : isOver
                            ? 'bg-brand-primary/20 border-brand-primary border-dashed ring-inset ring-2 ring-brand-primary/50'
                            : isFree
                            ? 'bg-transparent text-brand-textMutedDark/50 hover:bg-white/5'
                            : isLab
                            ? 'bg-brand-accent/10 hover:bg-brand-accent/15'
                            : isElective
                            ? 'bg-brand-warning/10 hover:bg-brand-warning/15'
                            : 'bg-brand-primary/5 hover:bg-brand-primary/10'
                        }`}
                      >
                        {isFree ? (
                          <div className="py-4 text-xs font-semibold uppercase tracking-widest text-brand-textMutedDark/40">Free</div>
                        ) : (
                          <div className="space-y-1.5 relative group">
                            <div className="font-poppins font-bold text-sm text-brand-primary flex items-center justify-center gap-1.5">
                              <span>{item.subject_code}</span>
                              {isLab && <span className="text-[9px] px-1.5 py-0.5 rounded bg-brand-accent/20 text-brand-accent font-bold uppercase tracking-wider">LAB</span>}
                            </div>
                            <div className="text-[11px] font-medium text-white line-clamp-1 opacity-90">{item.subject_name}</div>
                            <div className="flex flex-col items-center gap-1 pt-1 opacity-70 group-hover:opacity-100 transition-opacity">
                              <div className="text-[10px] text-brand-textMuted flex items-center justify-center gap-1.5">
                                <User className="w-3 h-3 text-brand-accent" />
                                <span className="truncate max-w-[80px]">{item.staff_name}</span>
                              </div>
                              <div className="text-[10px] text-brand-textMuted flex items-center justify-center gap-1.5">
                                <Home className="w-3 h-3 text-brand-success" />
                                <span className="truncate max-w-[80px]">{item.room_name}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </td>
                    </React.Fragment>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Direct Cell Edit Modal */}
      {editingCell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-bgDark/80 backdrop-blur-md p-4">
          <div className="glass-panel p-8 max-w-md w-full space-y-6">
            <div className="flex items-center justify-between border-b border-brand-borderDark pb-4">
              <h3 className="text-lg font-poppins font-bold text-white flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-brand-primary" />
                In-App Cell Slot Edit — {editingCell.day} Period {editingCell.period_index}
              </h3>
              <button onClick={() => setEditingCell(null)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-brand-textMuted hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Assign Subject</label>
                <select
                  value={cellForm.subject_id}
                  onChange={(e) => setCellForm({ ...cellForm, subject_id: e.target.value })}
                  className="modern-input"
                >
                  <option value="">-- Set Free Period --</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Assign Faculty Member</label>
                <select
                  value={cellForm.staff_id}
                  onChange={(e) => setCellForm({ ...cellForm, staff_id: e.target.value })}
                  className="modern-input"
                >
                  <option value="">-- None --</option>
                  {staffList.map((st) => (
                    <option key={st.id} value={st.id}>{st.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Assign Classroom / Lab Room</label>
                <select
                  value={cellForm.room_id}
                  onChange={(e) => setCellForm({ ...cellForm, room_id: e.target.value })}
                  className="modern-input"
                >
                  <option value="">-- None --</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>{r.name} ({r.room_type})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-brand-borderDark">
              {editingCell.current && editingCell.current.subject_code !== 'FREE' ? (
                <button
                  onClick={() => handleOpenDuplicateModal(editingCell.current, editingCell.day, editingCell.period_index)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-btn bg-brand-warning/10 text-brand-warning text-sm font-semibold border border-brand-warning/20 hover:bg-brand-warning/20 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                  <span>Duplicate Slot</span>
                </button>
              ) : <div />}

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setEditingCell(null)}
                  className="px-5 py-2.5 rounded-btn bg-white/5 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCellEdit}
                  className="ai-btn"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Edit</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Target Modal */}
      {duplicatingCell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-bgDark/80 backdrop-blur-md p-4">
          <div className="glass-panel p-8 max-w-md w-full space-y-6">
            <div className="flex items-center justify-between border-b border-brand-borderDark pb-4">
              <h3 className="text-lg font-poppins font-bold text-white flex items-center gap-2">
                <Copy className="w-5 h-5 text-brand-warning" />
                Duplicate Subject Slot ({duplicatingCell.item.subject_code})
              </h3>
              <button onClick={() => setDuplicatingCell(null)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-brand-textMuted hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-brand-textMutedDark">Select the target Day and Period slot to copy <b>{duplicatingCell.item.subject_name}</b> ({duplicatingCell.item.staff_name}).</p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Target Day</label>
                <select
                  value={dupTarget.day}
                  onChange={(e) => setDupTarget({ ...dupTarget, day: e.target.value })}
                  className="modern-input"
                >
                  {days.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-brand-textMutedDark uppercase tracking-wider mb-1.5">Target Period</label>
                <select
                  value={dupTarget.period_index}
                  onChange={(e) => setDupTarget({ ...dupTarget, period_index: e.target.value })}
                  className="modern-input"
                >
                  {Array.from({ length: periodsCount }).map((_, idx) => (
                    <option key={idx + 1} value={idx + 1}>Period {idx + 1}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-brand-borderDark">
              <button
                onClick={() => setDuplicatingCell(null)}
                className="px-5 py-2.5 rounded-btn bg-white/5 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDuplicate}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-btn bg-brand-warning hover:bg-brand-warning/90 text-brand-bgDark text-sm font-bold shadow-lg shadow-brand-warning/25 transition-all"
              >
                <Copy className="w-4 h-4" />
                <span>Confirm Duplicate</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
