
import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, AlertCircle, Sparkles, Database, ShieldCheck, Zap } from 'lucide-react';
import { Message, Complaint } from '../types';
import { processParentMessage } from '../geminiService';

interface ParentViewProps {
  knowledge: string;
  sourceUrl?: string;
  lastUpdated?: string;
  onComplaintDetected: (c: Omit<Complaint, 'id' | 'timestamp'>) => void;
}

const ParentView: React.FC<ParentViewProps> = ({ knowledge, sourceUrl, lastUpdated, onComplaintDetected }) => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      text: "Hi there 👋\nI’m the EMS School Assistant, connected to our school information system.\nAsk me about admissions, fees, curriculum, or school policies anytime.\nLet’s find the answers together." 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isSyncPending = knowledge.includes("Initializing") || knowledge.length < 50;

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const result = await processParentMessage(userMessage, history, knowledge, sourceUrl);
      
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: result.reply,
        isComplaintDetected: result.isComplaint 
      }]);

      if (result.isComplaint && result.complaintData) {
        onComplaintDetected(result.complaintData);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "Protocol Error: Unable to scan the repository at this moment. Please re-initiate or contact the admin node." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full glass-panel rounded-[40px] shadow-2xl border border-white/40 overflow-hidden floating">
      {/* EMS HUB Header */}
      <div className="p-8 bg-gradient-to-r from-white to-gray-50/50 border-b border-gray-100/50 flex items-center justify-between shadow-sm relative">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-200">
            <Sparkles size={20} className="text-white" />
          </div>
          <div className="flex flex-col">
            <h2 className="text-xl font-black text-indigo-950 tracking-tight uppercase leading-none">EMS HUB</h2>
            <div className="flex items-center gap-2 mt-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Synced • Live Repository Connected</span>
            </div>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">System Status</span>
            <span className="text-xs font-bold text-indigo-600">Level 5 Security</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100">
            <Zap size={18} className="text-indigo-600" />
          </div>
        </div>
      </div>

      {/* Unified Chat Stage */}
      <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-white/40">
        {isSyncPending && (
          <div className="mx-auto max-w-md bg-indigo-50/80 backdrop-blur-sm p-4 rounded-2xl border border-indigo-100 flex items-center gap-4 animate-pulse">
            <Loader2 className="animate-spin text-indigo-600" size={20} />
            <span className="text-sm font-bold text-indigo-900/60 uppercase tracking-widest">Establishing Neural Link...</span>
          </div>
        )}
        
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-500`}>
            <div className={`flex gap-4 max-w-[85%] md:max-w-[70%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`mt-1 flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
                m.role === 'user' 
                  ? 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white' 
                  : 'bg-white text-indigo-600 border border-gray-100'
              }`}>
                {m.role === 'user' ? <User size={20} /> : <Bot size={20} />}
              </div>
              <div className="flex flex-col gap-2">
                <div className={`p-5 rounded-[24px] text-sm font-medium leading-relaxed shadow-sm whitespace-pre-wrap ${
                  m.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                    : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                }`}>
                  {m.text}
                </div>
                {m.isComplaintDetected && (
                  <div className="flex items-center gap-2 text-[10px] text-amber-600 font-black uppercase tracking-[0.2em] ml-1">
                    <AlertCircle size={12} />
                    Auto-Logged for Administration
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-pulse">
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-white rounded-xl border border-gray-100 flex items-center justify-center">
                <Loader2 size={20} className="animate-spin text-indigo-400" />
              </div>
              <div className="p-5 bg-white/50 border border-gray-100 rounded-[24px] rounded-tl-none w-32 flex justify-around">
                <div className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce delay-100" />
                <div className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce delay-200" />
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Futuristic Input Interface */}
      <div className="p-10 bg-gradient-to-t from-gray-50/50 to-transparent">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-violet-600 rounded-[30px] blur opacity-10 group-hover:opacity-25 transition-opacity duration-500"></div>
          <div className="relative flex items-center gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isSyncPending}
                placeholder={isSyncPending ? "Connecting to matrix..." : "Ask about school fees, policy, or curriculum..."}
                className="w-full pl-8 pr-6 py-5 bg-white border-2 border-gray-100/50 rounded-[28px] focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all shadow-xl shadow-indigo-900/5 disabled:opacity-50 text-gray-900 font-medium placeholder:text-gray-400"
              />
            </div>
            <button
              type="submit"
              disabled={!input.trim() || isLoading || isSyncPending}
              className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white p-5 rounded-[28px] hover:shadow-2xl hover:shadow-indigo-500/40 hover:-translate-y-1 active:translate-y-0 transition-all disabled:opacity-30 shadow-xl shadow-indigo-900/20"
            >
              <Send size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
            </button>
          </div>
        </form>
        <div className="mt-4 flex justify-center items-center gap-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest opacity-60">
          <div className="flex items-center gap-2"><Database size={10} /> Sync: Active</div>
          <div className="flex items-center gap-2"><ShieldCheck size={10} /> Encryption: On</div>
        </div>
      </div>
    </div>
  );
};

export default ParentView;
