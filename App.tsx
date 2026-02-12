
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { View, Complaint, Message, SchoolKnowledge } from './types';
import ParentView from './components/ParentView';
import SettingsView from './components/SettingsView';
import InquiryView from './components/InquiryView';
import { MessageSquare, Settings, School, PlusCircle, RefreshCw, Activity, CloudDownload, Cpu, ShieldCheck } from 'lucide-react';
import { syncKnowledgeFromUrl } from './geminiService';

const App: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>(() => {
    const saved = localStorage.getItem('school_complaints');
    return saved ? JSON.parse(saved) : [];
  });

  const [knowledge, setKnowledge] = useState<SchoolKnowledge>(() => {
    const saved = localStorage.getItem('school_knowledge');
    if (saved) return JSON.parse(saved);
    
    return { 
      content: "Initial sync in progress...", 
      sourceUrl: "https://docs.google.com/document/d/1ZV0-SmWOTdi8-zwvxTuK5gCR3rCn0-Wy4wIJiujshjY/edit?usp=sharing",
      updatedAt: new Date().toISOString(),
      emailConfig: {
        serviceId: 'service_bhohau9', 
        templateId: '',
        publicKey: ''
      }
    };
  });

  const [isAutoSyncing, setIsAutoSyncing] = useState(false);
  const [syncCount, setSyncCount] = useState(0);
  const syncIntervalRef = useRef<number | null>(null);

  const performManualSync = async () => {
    if (!knowledge.sourceUrl || isAutoSyncing) return;
    setIsAutoSyncing(true);
    try {
      const extractedText = await syncKnowledgeFromUrl(knowledge.sourceUrl);
      if (extractedText && extractedText.length > 50) { 
        setKnowledge(prev => ({
          ...prev,
          content: extractedText,
          updatedAt: new Date().toISOString()
        }));
        setSyncCount(c => c + 1);
      }
    } catch (e) {
      console.error("Sync Error:", e);
    } finally {
      setIsAutoSyncing(false);
    }
  };

  useEffect(() => {
    performManualSync();
    syncIntervalRef.current = window.setInterval(performManualSync, 600000);
    return () => {
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    };
  }, [knowledge.sourceUrl]);

  useEffect(() => {
    localStorage.setItem('school_complaints', JSON.stringify(complaints));
  }, [complaints]);

  useEffect(() => {
    localStorage.setItem('school_knowledge', JSON.stringify(knowledge));
  }, [knowledge]);

  const addComplaint = (c: Omit<Complaint, 'id' | 'timestamp'>) => {
    const newComplaint: Complaint = {
      ...c,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      suggestedAction: (c as any).suggestedAction || "Review required."
    };
    setComplaints(prev => [newComplaint, ...prev]);
  };

  return (
    <Router>
      <div className="flex h-screen bg-transparent overflow-hidden text-gray-900">
        {/* Futuristic Mission Control Sidebar */}
        <aside className="w-72 sidebar-glass text-white flex flex-col z-20 relative">
          <div className="p-8 flex items-center gap-4 border-b border-white/5">
            <div className="bg-gradient-to-br from-indigo-500 to-violet-600 p-2.5 rounded-xl neon-glow">
              <Cpu className="w-7 h-7 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tighter leading-none">EMS BOT</span>
              <span className="text-[10px] font-bold text-indigo-400 tracking-widest uppercase mt-1">Intelligence Core</span>
            </div>
          </div>
          
          <nav className="flex-1 p-6 space-y-4 mt-4">
            <NavLink to="/" icon={<MessageSquare size={20} />} label="EMS HUB" />
            <NavLink to="/inquiry" icon={<ShieldCheck size={20} />} label="Secure Reporting" />
            <NavLink to="/settings" icon={<Settings size={20} />} label="Kernel Config" />
          </nav>

          {/* Neural Engine Indicator */}
          <div className="p-6 mt-auto border-t border-white/5">
            <div className="bg-white/5 rounded-2xl p-5 border border-white/10 hover:bg-white/10 transition-all group">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Neural Engine</span>
                <div className={`w-2 h-2 rounded-full ${isAutoSyncing ? 'bg-indigo-400 animate-pulse' : 'bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]'}`} />
              </div>
              
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-indigo-500/20 rounded-lg">
                  <Activity size={16} className={isAutoSyncing ? "text-indigo-400 animate-spin" : "text-emerald-400"} />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs text-white/90 font-bold">
                    {isAutoSyncing ? "Updating Matrix..." : "Systems Stable"}
                  </span>
                  <span className="text-[10px] text-white/40 font-medium">Synced {syncCount} times</span>
                </div>
              </div>

              <button 
                onClick={performManualSync}
                disabled={isAutoSyncing}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600/20 hover:bg-indigo-600/40 disabled:opacity-50 transition-all rounded-xl text-[10px] font-black uppercase tracking-widest text-white border border-indigo-500/30 group-hover:border-indigo-400/50"
              >
                <CloudDownload size={14} />
                Force Uplink
              </button>
            </div>
            
            <div className="mt-6 text-[10px] text-indigo-300/30 text-center font-bold tracking-widest uppercase">
              &copy; 2026 AT EMS BOT SYSTEMS
            </div>
          </div>
        </aside>

        {/* Intelligence Hub Content Stage */}
        <main className="flex-1 overflow-y-auto relative bg-transparent px-8 py-10">
          <div className="max-w-6xl mx-auto h-full flex flex-col">
            <Routes>
              <Route path="/" element={<ParentView knowledge={knowledge.content} sourceUrl={knowledge.sourceUrl} lastUpdated={knowledge.updatedAt} onComplaintDetected={addComplaint} />} />
              <Route path="/inquiry" element={<InquiryView onAddComplaint={addComplaint} knowledge={knowledge} />} />
              <Route path="/settings" element={<SettingsView knowledge={knowledge} setKnowledge={setKnowledge} />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
};

const NavLink: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link
      to={to}
      className={`group flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 relative ${
        isActive 
          ? 'bg-gradient-to-r from-indigo-600 to-violet-700 text-white shadow-lg shadow-indigo-900/40' 
          : 'text-indigo-300 hover:text-white hover:bg-white/5'
      }`}
    >
      <div className={`${isActive ? 'text-white' : 'text-indigo-500 group-hover:text-indigo-300'} transition-colors`}>
        {icon}
      </div>
      <span className="font-bold text-sm tracking-tight">{label}</span>
      {isActive && (
        <div className="absolute right-4 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
      )}
    </Link>
  );
};

export default App;
