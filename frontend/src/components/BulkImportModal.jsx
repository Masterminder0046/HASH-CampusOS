import React, { useState } from 'react';
import api from '../api';
import { Upload, Download, X, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';

export default function BulkImportModal({ isOpen, onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleDownloadTemplate = () => {
    window.open('http://127.0.0.1:8000/api/io/template/excel', '_blank');
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select an Excel (.xlsx) file to upload.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/io/import/excel', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data.summary);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to process Excel import.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="glass-panel rounded-3xl p-6 max-w-lg w-full space-y-5 border border-cyan-500/30">
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Excel / CSV Bulk Data Import</h3>
              <p className="text-xs text-slate-400">Import departments, classes, staff, subjects, and rooms in one click.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Download Sample Template Banner */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="text-xs">
            <span className="font-bold text-white block">Download Sample Excel Workbook</span>
            <span className="text-slate-400 text-[11px]">Includes formatted sheets for Departments, Staff, Subjects, Rooms & Allocations.</span>
          </div>
          <button
            onClick={handleDownloadTemplate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 text-xs font-bold border border-cyan-500/30 transition-all shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>

        {/* Upload Zone */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-400">Select Excel File (.xlsx)</label>
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileChange}
            className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-cyan-400 hover:file:bg-slate-700 cursor-pointer"
          />
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Bulk Import Successful!</span>
            </div>
            <ul className="grid grid-cols-2 gap-1 text-[11px] text-slate-300">
              <li>• Departments: {result.departments_added}</li>
              <li>• Classes: {result.classes_added}</li>
              <li>• Staff: {result.staff_added}</li>
              <li>• Rooms: {result.rooms_added}</li>
              <li>• Subjects: {result.subjects_added}</li>
              <li>• Allocations: {result.allocations_added}</li>
            </ul>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
          >
            Close
          </button>
          <button
            onClick={handleUpload}
            disabled={loading}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white text-xs font-bold shadow-lg shadow-cyan-500/25"
          >
            <Upload className="w-4 h-4" />
            <span>{loading ? 'Processing...' : 'Upload & Populate'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
