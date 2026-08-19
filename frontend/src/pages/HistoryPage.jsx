import React, { useState, useEffect } from 'react';
import { History, Filter, Search, Calendar, ChevronRight, AlertTriangle, ShieldCheck, Flame, Trash2, X, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';
import { api } from '../services/api';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    loadHistory(selectedFilter);
  }, [selectedFilter]);

  const loadHistory = async (filter) => {
    setLoading(true);
    try {
      const data = await api.getHistory(filter === 'ALL' ? null : filter);
      setHistory(data.items || []);
    } catch (e) {
      console.error('Error loading history:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to remove this record from history?')) return;
    try {
      await api.deleteHistoryItem(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      if (selectedRecord?.id === id) {
        setSelectedRecord(null);
      }
    } catch (err) {
      alert('Could not delete record.');
    }
  };

  const getLevelBadge = (level) => {
    switch (level) {
      case 'CRITICAL':
        return 'bg-red-500/20 text-red-300 border-red-500/40';
      case 'HIGH':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
      case 'MEDIUM':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      default:
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    }
  };

  const filteredItems = history.filter((item) => {
    if (!searchQuery) return true;
    return (
      item.situation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl glass-panel border border-gray-800">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/20">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-white">
              Situation Assessment Audit History
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Securely persisted safety evaluations, risk scores, factor logs, and guidance archives.
            </p>
          </div>
        </div>

        <div className="text-xs text-gray-400 font-mono">
          Total Logged Records: <strong className="text-indigo-300">{history.length}</strong>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Risk Level Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-gray-900/70 rounded-xl border border-gray-800">
          {[
            { id: 'ALL', label: 'All Levels' },
            { id: 'LOW', label: 'Low' },
            { id: 'MEDIUM', label: 'Medium' },
            { id: 'HIGH', label: 'High' },
            { id: 'CRITICAL', label: 'Critical' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setSelectedFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedFilter === f.id
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search situations or summaries..."
            className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-xl bg-gray-950/80 border border-gray-800 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* History List */}
      {loading ? (
        <div className="p-12 text-center text-gray-400 text-xs">Loading assessment history...</div>
      ) : filteredItems.length === 0 ? (
        <div className="p-12 rounded-3xl glass-panel border border-gray-800 text-center space-y-3">
          <History className="w-10 h-10 text-gray-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Assessment History Found</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            Analyze a situation from the Dashboard to record safety assessments in MongoDB Atlas.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedRecord(item)}
              className="p-4 rounded-2xl glass-panel border border-gray-800 hover:border-purple-500/40 cursor-pointer transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group"
            >
              <div className="flex items-start gap-3.5 flex-1 min-w-0">
                {/* Score Pill */}
                <div className="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-gray-950/80 border border-gray-800 flex-shrink-0">
                  <span className="font-heading text-lg font-extrabold text-white">
                    {item.risk_score}
                  </span>
                  <span className="text-[9px] text-gray-500 uppercase font-mono">/ 100</span>
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${getLevelBadge(item.risk_level)}`}>
                      {item.risk_level}
                    </span>
                    <span className="text-[11px] text-gray-400 flex items-center gap-1 font-mono">
                      <Calendar className="w-3 h-3" />
                      {new Date(item.created_at).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs text-gray-200 font-medium line-clamp-1 italic">
                    "{item.situation}"
                  </p>
                  <p className="text-[11px] text-gray-400 line-clamp-1">{item.summary}</p>
                </div>
              </div>

              {/* Right Telemetry & Actions */}
              <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end pt-2 md:pt-0 border-t md:border-t-0 border-gray-800/80 text-xs">
                <div className="text-[11px] text-gray-400 text-right hidden sm:block">
                  <span>{item.risk_factors?.length || 0} Factors</span> • <span>{item.recommended_actions?.length || 0} Actions</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => handleDelete(item.id, e)}
                    className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-950/30 transition"
                    title="Delete record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-900 group-hover:bg-purple-600 text-gray-300 group-hover:text-white transition text-xs font-semibold">
                    View Details
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assessment Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl rounded-3xl glass-panel border border-gray-700 p-6 md:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-center justify-center w-14 h-14 rounded-2xl bg-gray-950 border border-gray-800">
                  <span className="font-heading text-xl font-extrabold text-indigo-400">
                    {selectedRecord.risk_score}
                  </span>
                  <span className="text-[9px] text-gray-500 uppercase font-mono">/ 100</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded text-xs font-extrabold border ${getLevelBadge(selectedRecord.risk_level)}`}>
                      {selectedRecord.risk_level} RISK
                    </span>
                    <span className="text-xs text-gray-400 font-mono">
                      {new Date(selectedRecord.created_at).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-white mt-1">
                    Historical Assessment Detail
                  </h3>
                </div>
              </div>

              <button
                onClick={() => setSelectedRecord(null)}
                className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Original Situation */}
            <div className="p-4 rounded-2xl bg-gray-950/80 border border-gray-800 space-y-1">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">
                User Situation Description:
              </span>
              <p className="text-xs text-gray-200 italic leading-relaxed">
                "{selectedRecord.situation}"
              </p>
            </div>

            {/* Summary */}
            <div className="p-4 rounded-2xl bg-gray-900/60 border border-gray-800 text-xs text-gray-300 leading-relaxed">
              <span className="font-bold text-white block mb-1">AI Evaluator Summary:</span>
              {selectedRecord.summary}
            </div>

            {/* Detected Risk Factors */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block mb-2">
                Identified Risk Factors ({selectedRecord.risk_factors?.length || 0})
              </span>
              <div className="space-y-1.5">
                {selectedRecord.risk_factors?.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-950/60 border border-gray-800/80 text-xs text-gray-300"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Safety Actions */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block mb-2">
                Safety Recommendations Delivered
              </span>
              <div className="space-y-1.5">
                {selectedRecord.recommended_actions?.map((a, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl bg-gray-900/60 border border-gray-800 text-xs text-gray-300"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <span>{a}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-800 text-xs">
              <span className="text-gray-500 font-mono text-[11px]">
                Engine: {selectedRecord.engine_used || 'gemini'} • Confidence: {Math.round((selectedRecord.confidence || 0.9) * 100)}%
              </span>
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-md"
              >
                Close Audit Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
