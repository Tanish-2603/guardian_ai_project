import React from 'react';
import { Shield, Radio, Activity, AlertTriangle, Users, MapPin, History, Settings, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ activeTab, setActiveTab, onOpenSettings }) {
  const { systemHealth } = useAuth();

  const isOnline = systemHealth?.status === 'ONLINE';
  const isGeminiLive = systemHealth?.ai_engine?.api_key_configured;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-800/80 bg-safety-bg/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-rose-500 p-[1.5px] shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-safety-card rounded-[10px] flex items-center justify-center">
                <Shield className="w-5 h-5 text-indigo-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-indigo-300">
                  GuardianAI
                </span>
                <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  v1.0
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-medium">AI Emergency Risk Awareness & Guidance</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-gray-900/60 p-1 rounded-xl border border-gray-800">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Risk Analyzer
            </button>

            <button
              onClick={() => setActiveTab('contacts')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'contacts'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Emergency Contacts
            </button>

            <button
              onClick={() => setActiveTab('places')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'places'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              Safe Havens
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'history'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              History
            </button>
          </nav>

          {/* Right Status Badges & Controls */}
          <div className="flex items-center gap-3">
            {/* System Status Pill */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-gray-900/80 border border-gray-800 text-xs">
              <span className={`relative flex h-2 w-2`}>
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isOnline ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
              </span>
              <span className="text-gray-300 font-medium">
                {isOnline ? 'System Ready' : 'Connecting...'}
              </span>
              <span className="text-gray-600">|</span>
              <span className="text-[11px] text-indigo-400 font-semibold">
                {isGeminiLive ? 'Gemini AI' : 'Safety Engine'}
              </span>
            </div>

            {/* Settings Trigger */}
            <button
              onClick={onOpenSettings}
              className="p-2 rounded-xl bg-gray-900/70 border border-gray-800 text-gray-400 hover:text-white hover:border-gray-700 transition"
              title="System Settings & API Configuration"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Tab Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-gray-800 bg-gray-950/90 py-2">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 text-[11px] font-medium ${
            activeTab === 'dashboard' ? 'text-indigo-400' : 'text-gray-400'
          }`}
        >
          <Activity className="w-4 h-4" />
          Analyze
        </button>
        <button
          onClick={() => setActiveTab('contacts')}
          className={`flex flex-col items-center gap-1 text-[11px] font-medium ${
            activeTab === 'contacts' ? 'text-indigo-400' : 'text-gray-400'
          }`}
        >
          <Users className="w-4 h-4" />
          Contacts
        </button>
        <button
          onClick={() => setActiveTab('places')}
          className={`flex flex-col items-center gap-1 text-[11px] font-medium ${
            activeTab === 'places' ? 'text-indigo-400' : 'text-gray-400'
          }`}
        >
          <MapPin className="w-4 h-4" />
          Safe Places
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center gap-1 text-[11px] font-medium ${
            activeTab === 'history' ? 'text-indigo-400' : 'text-gray-400'
          }`}
        >
          <History className="w-4 h-4" />
          History
        </button>
      </div>
    </header>
  );
}
