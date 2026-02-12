
import React, { useState } from 'react';
import { Complaint, Severity } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { FileText, Mail, Download, Filter, Search, AlertTriangle } from 'lucide-react';
import { generateSummaryReport, prepareEmailContent } from '../geminiService';

interface ManagementViewProps {
  complaints: Complaint[];
}

const ManagementView: React.FC<ManagementViewProps> = ({ complaints }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportText, setReportText] = useState<string | null>(null);
  const [emailText, setEmailText] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  const stats = {
    total: complaints.length,
    high: complaints.filter(c => c.severity === Severity.HIGH).length,
    medium: complaints.filter(c => c.severity === Severity.MEDIUM).length,
    low: complaints.filter(c => c.severity === Severity.LOW).length,
  };

  const chartData = [
    { name: 'High', value: stats.high, color: '#ef4444' },
    { name: 'Medium', value: stats.medium, color: '#f59e0b' },
    { name: 'Low', value: stats.low, color: '#10b981' },
  ];

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const summary = await generateSummaryReport(complaints);
      setReportText(summary);
      setEmailText(null);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrepareEmail = async () => {
    if (!reportText) return;
    setIsGenerating(true);
    try {
      const email = await prepareEmailContent(reportText);
      setEmailText(email);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const filteredComplaints = complaints.filter(c => 
    c.summary.toLowerCase().includes(filter.toLowerCase()) || 
    c.category.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Management Dashboard</h1>
          <p className="text-gray-500">Track and analyze school complaints and parent feedback</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleGenerateReport}
            disabled={isGenerating || complaints.length === 0}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
          >
            {isGenerating ? <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> : <FileText size={18} />}
            Generate Report
          </button>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard label="Total Issues" value={stats.total} color="bg-blue-50 text-blue-700 border-blue-200" />
        <StatCard label="High Priority" value={stats.high} color="bg-red-50 text-red-700 border-red-200" icon={<AlertTriangle size={16} />} />
        <StatCard label="Medium Priority" value={stats.medium} color="bg-amber-50 text-amber-700 border-amber-200" />
        <StatCard label="Low Priority" value={stats.low} color="bg-emerald-50 text-emerald-700 border-emerald-200" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <Filter size={18} className="text-indigo-600" /> Severity Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Report Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <FileText size={18} className="text-indigo-600" /> Professional Report
            </h3>
            {reportText && !emailText && (
              <button 
                onClick={handlePrepareEmail}
                className="text-indigo-600 text-sm hover:underline flex items-center gap-1"
              >
                <Mail size={14} /> Prepare Email
              </button>
            )}
          </div>
          <div className="flex-1 bg-gray-50 rounded-xl p-4 overflow-y-auto max-h-64 text-sm font-mono text-gray-700 whitespace-pre-wrap leading-relaxed border border-gray-200">
            {emailText || reportText || (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2 italic">
                <FileText size={32} strokeWidth={1} />
                Generate a report to see AI summary
              </div>
            )}
          </div>
          {(reportText || emailText) && (
            <div className="mt-4 flex justify-end gap-2">
               <button 
                onClick={() => { setReportText(null); setEmailText(null); }}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Complaint List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-lg font-semibold">Complaint Log</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search complaints..." 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm w-full md:w-64"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-semibold">
              <tr>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Details</th>
                <th className="px-6 py-3">Student</th>
                <th className="px-6 py-3">Severity</th>
                <th className="px-6 py-3">Suggested Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredComplaints.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 text-xs text-gray-500">
                    {new Date(c.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium px-2 py-1 bg-indigo-50 text-indigo-700 rounded-md">
                      {c.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-900 font-medium line-clamp-1">{c.summary}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {c.studentName ? `${c.studentName} (${c.studentClass})` : 'N/A'}
                  </td>
                  <td className="px-6 py-4">
                    <SeverityBadge severity={c.severity} />
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-600 max-w-xs">
                    {c.suggestedAction}
                  </td>
                </tr>
              ))}
              {filteredComplaints.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 italic">
                    No complaints found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, color, icon }: { label: string, value: number, color: string, icon?: React.ReactNode }) => (
  <div className={`${color} p-6 rounded-2xl border shadow-sm transition-transform hover:scale-[1.02] duration-200`}>
    <div className="flex items-center justify-between mb-1">
      <span className="text-xs font-bold uppercase tracking-wider opacity-80">{label}</span>
      {icon}
    </div>
    <div className="text-3xl font-black">{value}</div>
  </div>
);

const SeverityBadge = ({ severity }: { severity: Severity }) => {
  const styles = {
    [Severity.HIGH]: 'bg-red-100 text-red-700',
    [Severity.MEDIUM]: 'bg-amber-100 text-amber-700',
    [Severity.LOW]: 'bg-emerald-100 text-emerald-700',
  };
  return (
    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${styles[severity]}`}>
      {severity}
    </span>
  );
};

export default ManagementView;
