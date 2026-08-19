import React from 'react';
import { X, Server, Database, Cpu, MapPin, CheckCircle, AlertTriangle, RefreshCw, Key } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SettingsModal({ isOpen, onClose }) {
  const { systemHealth, refreshHealth } = useAuth();

  if (!isOpen) return null;

  const isOnline = systemHealth?.status === 'ONLINE';
  const isMongoLive = systemHealth?.database?.type === 'MongoDB Atlas';
  const isGeminiLive = systemHealth?.ai_engine?.api_key_configured;
  const isMapsLive = systemHealth?.geolocation_engine?.api_key_configured;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-xl rounded-2xl glass-panel border border-gray-700 p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-white">
                GuardianAI System Architecture & Settings
              </h3>
              <p className="text-xs text-gray-400">
                Live inspection of backend services, database persistence, and AI models.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Subsystem Health Cards */}
        <div className="space-y-2.5 text-xs">
          {/* Backend API */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-900/60 border border-gray-800">
            <div className="flex items-center gap-2.5">
              <Server className="w-4 h-4 text-indigo-400" />
              <div>
                <span className="font-bold text-white block">FastAPI Server</span>
                <span className="text-[11px] text-gray-400">Port 8000 • REST Endpoints</span>
              </div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${isOnline ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-red-500/20 text-red-300 border-red-500/40'}`}>
              {isOnline ? 'ONLINE' : 'DISCONNECTED'}
            </span>
          </div>

          {/* Database (MongoDB Atlas) */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-900/60 border border-gray-800">
            <div className="flex items-center gap-2.5">
              <Database className="w-4 h-4 text-emerald-400" />
              <div>
                <span className="font-bold text-white block">
                  Database Persistence ({systemHealth?.database?.type || 'Local Store'})
                </span>
                <span className="text-[11px] text-gray-400">
                  {isMongoLive ? 'Connected to MongoDB Atlas' : 'Local Fallback Storage Active (Zero Config)'}
                </span>
              </div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${isMongoLive ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'}`}>
              {isMongoLive ? 'ATLAS LIVE' : 'LOCAL READY'}
            </span>
          </div>

          {/* AI Risk Engine */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-900/60 border border-gray-800">
            <div className="flex items-center gap-2.5">
              <Cpu className="w-4 h-4 text-purple-400" />
              <div>
                <span className="font-bold text-white block">
                  AI Risk Engine ({systemHealth?.ai_engine?.mode || 'Reasoning Core'})
                </span>
                <span className="text-[11px] text-gray-400">
                  {isGeminiLive ? 'Google Gemini 1.5/2.0 API Active' : 'Guardian Contextual Safety Engine Active'}
                </span>
              </div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${isGeminiLive ? 'bg-purple-500/20 text-purple-300 border-purple-500/40' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'}`}>
              {isGeminiLive ? 'GEMINI LIVE' : 'SAFETY ENGINE'}
            </span>
          </div>

          {/* Maps / Safe Haven Radar */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-900/60 border border-gray-800">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-rose-400" />
              <div>
                <span className="font-bold text-white block">
                  Geolocation & Safe Havens ({systemHealth?.geolocation_engine?.mode || 'Geo Directory'})
                </span>
                <span className="text-[11px] text-gray-400">
                  {isMapsLive ? 'Google Places API Connected' : 'Curated Geo-Distance Radar Active'}
                </span>
              </div>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${isMapsLive ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'}`}>
              {isMapsLive ? 'MAPS LIVE' : 'GEO RADAR'}
            </span>
          </div>
        </div>

        {/* Environment Configuration Help */}
        <div className="p-3.5 rounded-xl bg-gray-950/80 border border-gray-800 text-xs text-gray-300 space-y-2">
          <div className="flex items-center gap-2 text-indigo-400 font-bold">
            <Key className="w-4 h-4" />
            <span>Configuring Production Keys in `.env`:</span>
          </div>
          <p className="text-gray-400 leading-relaxed text-[11px]">
            To connect MongoDB Atlas or Google Gemini API, add your credentials to <code className="text-indigo-300 bg-gray-900 px-1 py-0.5 rounded">backend/.env</code>:
          </p>
          <pre className="p-2 rounded bg-gray-900 font-mono text-[10px] text-gray-300 overflow-x-auto">
{`MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/
GEMINI_API_KEY=AIzaSy...
GOOGLE_MAPS_API_KEY=AIzaSy...`}
          </pre>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={refreshHealth}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-700 text-xs font-semibold text-gray-300 hover:text-white transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Recheck Health</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-md"
          >
            Close Settings
          </button>
        </div>
      </div>
    </div>
  );
}
