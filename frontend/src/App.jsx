import React, { useState, useEffect } from 'react';
import api from './api';

// Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import SetupWizard from './components/SetupWizard';
import ClassesManager from './components/ClassesManager';
import StaffManager from './components/StaffManager';
import SubjectManager from './components/SubjectManager';
import AllocationManager from './components/AllocationManager';
import PreCheckBanner from './components/PreCheckBanner';
import DraftSelector from './components/DraftSelector';
import TimetableGrid from './components/TimetableGrid';
import AdminDashboard from './components/AdminDashboard';
import BulkImportModal from './components/BulkImportModal';

import { Sparkles, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isBulkOpen, setIsBulkOpen] = useState(false);

  // Core App State
  const [validation, setValidation] = useState(null);
  const [drafts, setDrafts] = useState([]);
  const [activeDraftId, setActiveDraftId] = useState(null);
  const [classes, setClasses] = useState([]);
  const [config, setConfig] = useState(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchInitialState();
  }, []);

  const fetchInitialState = async () => {
    try {
      const [vRes, dRes, cRes, cfgRes] = await Promise.all([
        api.get('/timetable/pre-validate'),
        api.get('/timetable/drafts'),
        api.get('/classes'),
        api.get('/config')
      ]);

      setValidation(vRes.data);
      setDrafts(dRes.data);
      setClasses(cRes.data);
      setConfig(cfgRes.data);

      const active = dRes.data.find(d => d.is_active) || dRes.data[0];
      if (active) setActiveDraftId(active.id);

    } catch (err) {
      console.error("Failed to load initial state:", err);
    }
  };

  const handleGenerateTimetable = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/timetable/generate', { num_drafts: 3 });
      setDrafts(res.data);
      if (res.data.length > 0) {
        setActiveDraftId(res.data[0].id);
      }
      fetchInitialState();
      setActiveTab('generator');
    } catch (err) {
      alert(err.response?.data?.detail?.message || err.response?.data?.detail || 'Failed to generate timetable drafts.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectDraft = async (draftId) => {
    try {
      await api.put(`/timetable/drafts/${draftId}/active`);
      setActiveDraftId(draftId);
      const res = await api.get('/timetable/drafts');
      setDrafts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const activeDraft = drafts.find(d => d.id === activeDraftId) || drafts[0];

  const pageVariants = {
    initial: { opacity: 0, y: 10, scale: 0.98 },
    in: { opacity: 1, y: 0, scale: 1 },
    out: { opacity: 0, y: -10, scale: 0.98 }
  };

  const pageTransition = {
    type: 'tween',
    ease: 'anticipate',
    duration: 0.3
  };

  return (
    <div className="min-h-screen bg-brand-bgDark text-brand-textMainDark flex selection:bg-brand-primary/50">
      
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top Navbar */}
        <Navbar onOpenBulkImport={() => setIsBulkOpen(true)} />

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Pre-Validation Status Banner */}
            <PreCheckBanner
              validation={validation}
              onRecheck={fetchInitialState}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial="initial"
                animate="in"
                exit="out"
                variants={pageVariants}
                transition={pageTransition}
              >
                {activeTab === 'setup' && <SetupWizard onNext={() => setActiveTab('classes')} />}
                {activeTab === 'classes' && <ClassesManager />}
                {activeTab === 'staff' && <StaffManager />}
                {activeTab === 'subjects' && <SubjectManager />}
                {activeTab === 'allocations' && <AllocationManager />}
                
                {activeTab === 'dashboard' && <AdminDashboard activeDraftId={activeDraftId} />}

                {activeTab === 'generator' && (
                  <div className="space-y-6">
                    {/* Generator Action Box */}
                    <div className="glass-panel p-6 flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-brand-accent">
                      <div>
                        <h3 className="text-lg font-poppins font-bold text-white flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-brand-accent" />
                          AI Scheduler Engine
                        </h3>
                        <p className="text-sm text-brand-textMutedDark">Uses Constraint Programming to optimize 3 conflict-free timetable drafts.</p>
                      </div>

                      <button
                        onClick={handleGenerateTimetable}
                        disabled={generating || (validation && !validation.valid)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-lg transition-all ${
                          generating || (validation && !validation.valid)
                            ? 'bg-brand-cardDark text-brand-textMutedDark cursor-not-allowed border border-brand-borderDark'
                            : 'bg-ai-gradient text-white shadow-glow hover:-translate-y-0.5'
                        }`}
                      >
                        <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
                        <span>{generating ? 'Optimizing Schedule...' : 'Generate New Drafts'}</span>
                      </button>
                    </div>

                    <DraftSelector
                      drafts={drafts}
                      activeDraftId={activeDraftId}
                      onSelectDraft={handleSelectDraft}
                    />

                    <TimetableGrid
                      classes={classes}
                      activeDraft={activeDraft}
                      config={config}
                      onGridUpdate={fetchInitialState}
                    />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

          </div>
        </main>
      </div>

      {/* Bulk Excel Import Modal */}
      <BulkImportModal
        isOpen={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
        onSuccess={() => {
          setIsBulkOpen(false);
          fetchInitialState();
        }}
      />

    </div>
  );
}
