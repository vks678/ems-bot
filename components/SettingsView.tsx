
import React, { useState, useEffect } from 'react';
import { SchoolKnowledge, EmailConfig } from '../types';
import { Save, Info, RefreshCw, BookOpen, Clock, Mail, ShieldCheck, ChevronDown, ChevronUp, Link as LinkIcon, Globe, Lock, ShieldAlert, Key, Terminal, Fingerprint } from 'lucide-react';
import { syncKnowledgeFromUrl } from '../geminiService';

interface SettingsViewProps {
  knowledge: SchoolKnowledge;
  setKnowledge: (k: SchoolKnowledge) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ knowledge, setKnowledge }) => {
  const [isAuthorized, setIsAuthorized] = useState(() => {
    return sessionStorage.getItem('admin_authorized') === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);

  const [content, setContent] = useState(knowledge.content);
  const [sourceUrl, setSourceUrl] = useState(knowledge.sourceUrl || '');
  const [emailConfig, setEmailConfig] = useState<EmailConfig>(knowledge.emailConfig || {
    serviceId: 'service_bhohau9',
    templateId: '',
    publicKey: ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleAuthorize = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'TSP#26') {
      setIsAuthorized(true);
      sessionStorage.setItem('admin_authorized', 'true');
      setAuthError(false);
    } else {
      setAuthError(true);
      setTimeout(() => setAuthError(false), 2000);
    }
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setKnowledge({
        content,
        sourceUrl,
        emailConfig,
        updatedAt: new Date().toISOString()
      });
      setIsSaving(false);
    }, 600);
  };

  const handleSyncFromUrl = async () => {
    if (!sourceUrl.trim()) return;
    setIsSyncing(true);
    try {
      const extractedText = await syncKnowledgeFromUrl(sourceUrl);
      if (extractedText) {
        setContent(extractedText);
      }
    } catch (e) {
      console.error(e);
      alert("Neural Sync Interrupted: Link accessibility error.");
    } finally {
      setIsSyncing(false);
    }
  };

  if (!isAuthorized) {
    return (
      <div className="flex items-center justify-center h-full min-h-[70vh] perspective-container animate-in fade-in zoom-in-95 duration-700">
        <div className={`glass-panel p-12 rounded-[3rem] shadow-[0_50px_100px_rgba(0,0,0,0.1)] border-2 ${authError ? 'border-red-400/50 animate-shake' : 'border-white'} w-full max-w-lg text-center space-y-8 transition-all hover-3d relative overflow-hidden`}>
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl" />
          
          <div className="relative inline-flex items-center justify-center w-28 h-28 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-[2.5rem] text-indigo-600 shadow-xl mb-4 group">
            <div className="absolute inset-0 bg-indigo-600/5 rounded-[2.5rem] animate-pulse" />
            <Fingerprint size={48} className="group-hover:scale-110 transition-transform duration-500" />
          </div>
          
          <div className="relative">
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Secure Kernel Access</h2>
            <p className="text-slate-500 font-medium text-sm mt-3 opacity-70">EMS BOT Administrative Authentication Required</p>
          </div>
          
          <form onSubmit={handleAuthorize} className="space-y-6 relative">
            <div className="relative group">
              <Key className="absolute left-5 top-1/2 -translate-y-1/2 text-indigo-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="ACCESS KEYCODE"
                className="w-full pl-14 pr-6 py-5 bg-white border-2 border-indigo-50 rounded-[2rem] focus:ring-8 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-mono tracking-widest text-center text-lg"
                autoFocus
              />
            </div>
            {authError && (
              <div className="flex items-center gap-2 text-red-600 text-[10px] font-black uppercase tracking-[0.3em] justify-center animate-bounce">
                <ShieldAlert size={14} />
                Access Blocked: Invalid Credentials
              </div>
            )}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-indigo-600 to-indigo-800 text-white py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest hover:from-indigo-700 hover:to-indigo-900 transition-all shadow-[0_20px_40px_rgba(79,70,229,0.3)] hover:-translate-y-1 active:translate-y-0"
            >
              Authorize Entry
            </button>
          </form>
          
          <div className="pt-6 border-t border-indigo-50/50">
            <p className="text-[10px] text-indigo-400 uppercase tracking-[0.5em] font-black opacity-40">Encrypted Terminal v2.5</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in slide-in-from-bottom-8 duration-700 pb-20">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic">Kernel Configuration</h1>
          <p className="text-slate-500 font-medium mt-1 opacity-70">Central intelligence node and routing matrix management.</p>
        </div>
        <button 
          onClick={() => {
            sessionStorage.removeItem('admin_authorized');
            setIsAuthorized(false);
          }}
          className="px-6 py-2 bg-white/80 border-2 border-indigo-100 text-xs font-black text-indigo-600 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all uppercase tracking-widest rounded-2xl shadow-sm flex items-center gap-2"
        >
          <Lock size={14} /> TERMINATE SESSION
        </button>
      </header>

      {/* 3D Glass Cards */}
      <div className="grid grid-cols-1 gap-10">
        <section className="glass-panel rounded-[3rem] shadow-2xl overflow-hidden border-2 border-white hover-3d transition-transform duration-500">
          <div className="p-8 border-b border-indigo-50 bg-gradient-to-r from-indigo-50 to-white flex items-center justify-between">
            <div className="flex items-center gap-4 text-indigo-900 font-black uppercase tracking-widest italic text-sm">
              <div className="p-2 bg-white rounded-xl shadow-md"><LinkIcon size={20} /></div>
              Data Ingestion Source
            </div>
            <div className="text-[10px] text-emerald-600 font-black uppercase tracking-[0.2em] bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100 animate-pulse">
              LIVE LINK ACTIVE
            </div>
          </div>
          <div className="p-10 space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Knowledge Repository URL</label>
              <div className="flex gap-4">
                <input
                  type="text"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://docs.google.com/..."
                  className="flex-1 p-5 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-400 outline-none font-medium text-slate-700"
                />
                <button
                  onClick={handleSyncFromUrl}
                  disabled={isSyncing || !sourceUrl}
                  className="flex items-center gap-3 bg-indigo-600 text-white px-10 py-5 rounded-[1.5rem] hover:bg-indigo-700 disabled:opacity-50 transition-all font-black uppercase tracking-widest text-xs shadow-xl hover:-translate-y-1"
                >
                  {isSyncing ? <RefreshCw className="animate-spin" size={20} /> : <Globe size={20} />}
                  {isSyncing ? 'Syncing Matrix...' : 'Force Uplink'}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="glass-panel rounded-[3rem] shadow-2xl overflow-hidden border-2 border-white hover-3d transition-transform duration-500">
          <div className="p-8 border-b border-indigo-50 bg-gradient-to-r from-indigo-50 to-white flex items-center justify-between">
            <div className="flex items-center gap-4 text-indigo-900 font-black uppercase tracking-widest italic text-sm">
              <div className="p-2 bg-white rounded-xl shadow-md"><Mail size={20} /></div>
              Routing Protocol (Email)
            </div>
          </div>
          <div className="p-10 space-y-8">
            <div className="space-y-3">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">EmailJS Service Node ID</label>
              <input
                type="text"
                value={emailConfig.serviceId}
                onChange={(e) => setEmailConfig({...emailConfig, serviceId: e.target.value})}
                className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-400 outline-none font-mono text-indigo-700 text-lg"
              />
            </div>

            <div className="pt-4">
              <button 
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-xs font-black text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-[0.2em]"
              >
                <Terminal size={16} />
                {showAdvanced ? 'Collapse Auth Matrix' : 'Expand Auth Matrix (Required for Uplink)'}
              </button>
              
              {showAdvanced && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8 animate-in slide-in-from-top-4 duration-500">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Template Key</label>
                    <input
                      type="text"
                      value={emailConfig.templateId}
                      onChange={(e) => setEmailConfig({...emailConfig, templateId: e.target.value})}
                      className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-sm focus:ring-8 focus:ring-indigo-500/5 outline-none font-mono"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Public Encryption Key</label>
                    <input
                      type="text"
                      value={emailConfig.publicKey}
                      onChange={(e) => setEmailConfig({...emailConfig, publicKey: e.target.value})}
                      className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-sm focus:ring-8 focus:ring-indigo-500/5 outline-none font-mono"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="glass-panel rounded-[3rem] shadow-2xl overflow-hidden border-2 border-white">
          <div className="p-8 border-b border-indigo-50 bg-gradient-to-r from-indigo-50 to-white flex items-center justify-between">
            <div className="flex items-center gap-4 text-indigo-900 font-black uppercase tracking-widest italic text-sm">
              <div className="p-2 bg-white rounded-xl shadow-md"><BookOpen size={20} /></div>
              Neural Cache Content
            </div>
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <Clock size={14} />
              Last Updated: {new Date(knowledge.updatedAt).toLocaleString()}
            </div>
          </div>
          
          <div className="p-10 space-y-6">
            <div className="relative group">
              <div className="absolute inset-0 bg-indigo-500/5 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full h-96 p-8 bg-slate-50/50 border-2 border-slate-100 rounded-[2rem] focus:outline-none focus:ring-8 focus:ring-indigo-500/5 focus:bg-white transition-all font-mono text-xs leading-loose"
                placeholder="Synchronize link to populate neural cache..."
              />
            </div>

            <div className="flex justify-end pt-6">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-3 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white px-12 py-5 rounded-[2rem] hover:from-emerald-500 hover:to-emerald-400 transition-all shadow-2xl hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 font-black uppercase tracking-widest text-xs"
              >
                {isSaving ? <RefreshCw className="animate-spin" size={20} /> : <ShieldCheck size={20} />}
                {isSaving ? 'Updating Core...' : 'Commit Configuration'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SettingsView;
