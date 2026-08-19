import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import ContactsPage from './pages/ContactsPage';
import SafePlacesPage from './pages/SafePlacesPage';
import HistoryPage from './pages/HistoryPage';
import SettingsModal from './components/SettingsModal';
import { Shield, Heart, LifeBuoy, ExternalLink } from 'lucide-react';

function AppContent() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-safety-bg text-gray-100 selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
        {activeTab === 'contacts' && <ContactsPage />}
        {activeTab === 'places' && <SafePlacesPage />}
        {activeTab === 'history' && <HistoryPage />}
      </main>

      {/* Footer & Emergency Disclaimer */}
      <footer className="w-full border-t border-gray-800/80 bg-gray-950/80 py-6 mt-12 text-xs text-gray-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-heading font-bold text-gray-200">GuardianAI</span>
            <span className="text-gray-600">•</span>
            <span>AI Emergency Risk Detector for Safety Hackathon</span>
          </div>

          <div className="text-center md:text-right max-w-xl text-[11px] text-gray-400 leading-snug">
            <strong className="text-amber-400/90 font-semibold">Safety Notice:</strong> GuardianAI provides situational risk analysis and de-escalation guidance. If you are facing an active emergency or physical threat, dial local emergency services (e.g. 911 / 112) immediately.
          </div>
        </div>
      </footer>

      {/* Subsystem & Environment Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
