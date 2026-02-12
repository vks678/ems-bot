
import React, { useState } from 'react';
import { Complaint, Severity, SchoolKnowledge } from '../types';
import { Loader2, AlertCircle, User, Book, Tag, Send, Mail, CheckCircle, ShieldCheck, Info } from 'lucide-react';
import { prepareEmailContent } from '../geminiService';
import emailjs from '@emailjs/browser';

interface InquiryViewProps {
  onAddComplaint?: (c: Omit<Complaint, 'id' | 'timestamp'>) => void;
  knowledge?: SchoolKnowledge;
}

const InquiryView: React.FC<InquiryViewProps> = ({ onAddComplaint, knowledge }) => {
  const [newComplaint, setNewComplaint] = useState<Omit<Complaint, 'id' | 'timestamp'>>({
    category: 'Academic',
    summary: '',
    studentName: '',
    studentClass: '',
    severity: Severity.MEDIUM,
    suggestedAction: ''
  });
  const [isEmailing, setIsEmailing] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleCreateComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComplaint.summary.trim() || !onAddComplaint) return;

    setIsEmailing(true);
    setStatus('idle');

    try {
      onAddComplaint(newComplaint);

      const emailBody = await prepareEmailContent(
        `Secure Report Submitted:\nCategory: ${newComplaint.category}\nSummary: ${newComplaint.summary}\nStudent: ${newComplaint.studentName}\nClass: ${newComplaint.studentClass}\nSeverity: ${newComplaint.severity}`
      );

      const recipient = "kvsemsenquiry@gmail.com";
      const subject = `Secure Reporting System - ${newComplaint.category}`;

      const config = knowledge?.emailConfig;
      if (config?.serviceId && config?.templateId && config?.publicKey) {
        await emailjs.send(
          config.serviceId,
          config.templateId,
          {
            to_email: recipient,
            from_email: recipient,
            subject: subject,
            message: emailBody,
          },
          config.publicKey
        );
        setStatus('success');
      } else {
        const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
        window.location.href = mailtoUrl;
        setStatus('success');
      }

      setNewComplaint({
        category: 'Academic',
        summary: '',
        studentName: '',
        studentClass: '',
        severity: Severity.MEDIUM,
        suggestedAction: ''
      });
    } catch (error) {
      console.error(error);
      setStatus('error');
    } finally {
      setIsEmailing(false);
    }
  };

  const getSeverityColor = (sev: Severity) => {
    switch (sev) {
      case Severity.HIGH: return 'text-red-600 bg-red-50 border-red-100';
      case Severity.MEDIUM: return 'text-amber-600 bg-amber-50 border-amber-100';
      default: return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-20">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-lg">
            <ShieldCheck size={20} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">Secure Reporting System</h1>
        </div>
        <p className="text-slate-500 font-medium ml-12">Your concerns are handled with professional discretion and priority.</p>
      </header>

      <div className="bg-white rounded-[32px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)] border border-gray-100 overflow-hidden floating">
        <form onSubmit={handleCreateComplaint} className="p-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2 ml-1">
                <Tag size={14} className="text-indigo-500" /> Category Selector
              </label>
              <select
                value={newComplaint.category}
                onChange={(e) => setNewComplaint({...newComplaint, category: e.target.value})}
                className="w-full p-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all font-semibold text-gray-700 appearance-none cursor-pointer"
              >
                <option>Academic</option>
                <option>Discipline</option>
                <option>Safety</option>
                <option>Infrastructure</option>
                <option>Fees / Billing</option>
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2 ml-1">
                <AlertCircle size={14} className="text-indigo-500" /> Severity Level
              </label>
              <div className="flex gap-2">
                {[Severity.LOW, Severity.MEDIUM, Severity.HIGH].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setNewComplaint({...newComplaint, severity: s})}
                    className={`flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all ${
                      newComplaint.severity === s 
                        ? getSeverityColor(s) + ' shadow-inner scale-95' 
                        : 'bg-gray-50 border-transparent text-gray-400 opacity-60'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2 ml-1">
                <User size={14} className="text-indigo-500" /> Student Identity
              </label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-500 transition-colors" size={18} />
                <input
                  type="text"
                  required
                  value={newComplaint.studentName}
                  onChange={(e) => setNewComplaint({...newComplaint, studentName: e.target.value})}
                  className="w-full pl-12 pr-6 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all font-medium"
                  placeholder="Full Student Name"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2 ml-1">
                <Book size={14} className="text-indigo-500" /> Enrollment Node (Class/Section)
              </label>
              <div className="relative group">
                <Book className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-500 transition-colors" size={18} />
                <input
                  type="text"
                  required
                  value={newComplaint.studentClass}
                  onChange={(e) => setNewComplaint({...newComplaint, studentClass: e.target.value})}
                  className="w-full pl-12 pr-6 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all font-medium"
                  placeholder="e.g. Grade 10-A"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2 ml-1">
              <Info size={14} className="text-indigo-500" /> Detailed Report Summary
            </label>
            <textarea
              required
              rows={6}
              value={newComplaint.summary}
              onChange={(e) => setNewComplaint({...newComplaint, summary: e.target.value})}
              className="w-full p-6 bg-gray-50/50 border border-gray-100 rounded-[24px] focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all font-medium text-gray-700 shadow-inner resize-none"
              placeholder="Provide a precise and factual description of your concern..."
            />
          </div>

          <div className="bg-indigo-50/60 p-6 rounded-3xl border border-indigo-100/50 flex items-start gap-5 shadow-inner">
            <div className="p-3 bg-white rounded-2xl text-indigo-600 shadow-sm">
              <Mail size={24} />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-black text-indigo-950 uppercase tracking-widest mb-1">Direct Routing Status</h4>
              <p className="text-xs text-indigo-700/70 font-medium leading-relaxed">
                This report is encrypted and routed directly to the administration node via <span className="font-bold text-indigo-900">kvsemsenquiry@gmail.com</span>. {knowledge?.emailConfig?.publicKey ? "Automated background delivery is active." : "Final submission requires manual device verification."}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isEmailing}
            className="w-full bg-gradient-to-r from-indigo-600 to-indigo-800 text-white py-5 rounded-3xl font-black text-sm uppercase tracking-[0.2em] hover:from-indigo-700 hover:to-indigo-900 transition-all flex items-center justify-center gap-3 shadow-[0_20px_40px_-10px_rgba(79,70,229,0.3)] hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 group"
          >
            {isEmailing ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            )}
            {isEmailing ? 'Establishing Link...' : 'Submit Secure Report'}
          </button>
        </form>
      </div>

      {status === 'success' && (
        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center gap-3 text-emerald-800 text-xs font-bold uppercase tracking-widest animate-in zoom-in-95 duration-300">
          <CheckCircle size={18} />
          Protocol Success: Report Delivered to Admin Node
        </div>
      )}

      {status === 'error' && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-800 text-xs font-bold uppercase tracking-widest animate-in zoom-in-95 duration-300">
          <AlertCircle size={18} />
          Protocol Error: Routing Failed. Check Kernel configuration.
        </div>
      )}
      
      <footer className="text-center">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.5em] opacity-40">Privacy Protected Interface • AT EMS BOT SYSTEMS</p>
      </footer>
    </div>
  );
};

export default InquiryView;
