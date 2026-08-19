import React, { useState, useEffect, useRef } from 'react';
import { Shield, Activity, Mic, MicOff, Send, AlertTriangle, Sparkles, Navigation, Users, History, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import RiskGauge from '../components/RiskGauge';
import ElevatedRiskBanner from '../components/ElevatedRiskBanner';
import ActionChecklist from '../components/ActionChecklist';
import DemoScenarioPills from '../components/DemoScenarioPills';
import PipelineExplainer from '../components/PipelineExplainer';
import NotificationModal from '../components/NotificationModal';

export default function Dashboard({ setActiveTab }) {
  const [situation, setSituation] = useState('');
  const [loading, setLoading] = useState(false);
  const [assessment, setAssessment] = useState(null);
  const [error, setError] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
  const [userLocation, setUserLocation] = useState(null);

  const recognitionRef = useRef(null);

  // Initialize Speech Recognition if supported
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setSituation((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    // Geolocation prefetch
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        (err) => console.log('Location not granted', err),
        { timeout: 5000 }
      );
    }
  }, []);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported on this browser. You can type your situation directly.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('Could not start speech recognition:', err);
      }
    }
  };

  const handleAnalyze = async (textToAnalyze = null) => {
    const query = typeof textToAnalyze === 'string' ? textToAnalyze : situation;
    if (!query || query.trim().length < 3) {
      setError('Please describe what is happening in a few words.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await api.analyzeSituation(query.trim(), userLocation);
      setAssessment(result);

      // Trigger low-risk confetti celebration if completely safe
      if (result.risk_level === 'LOW') {
        confetti({
          particleCount: 30,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#10B981', '#34D399', '#6EE7B7'],
        });
      }
    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectScenario = (presetPrompt) => {
    setSituation(presetPrompt);
    handleAnalyze(presetPrompt);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Hero Card: Situation Input & Voice */}
      <div className="relative overflow-hidden rounded-3xl glass-panel border border-gray-800 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"></div>

        <div className="relative space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  AI Emergency Situation Analyzer
                </span>
                <span className="text-xs text-gray-400 font-medium">Real-time Multimodal Ingestion</span>
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white mt-1">
                How are you feeling right now?
              </h1>
              <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-2xl">
                Describe your environment, surroundings, or any immediate concern. GuardianAI calculates real-time risk scores, extracts contributing threat factors, and provides non-confrontational safety next steps.
              </p>
            </div>

            {/* Quick System Ready Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-900/80 border border-gray-800 text-xs font-semibold text-emerald-400 self-start sm:self-auto">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              System Ready
            </div>
          </div>

          {/* Situation Text Input Box */}
          <div className="relative">
            <textarea
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder="Describe what is happening. For example: I am walking home from college and someone has been following me for the last 10 minutes..."
              rows={4}
              className="w-full p-4 sm:p-5 pr-14 rounded-2xl bg-gray-950/85 border border-gray-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-sm sm:text-base text-gray-100 placeholder-gray-500 transition focus:outline-none resize-none"
            />

            {/* Microphone Toggle Button */}
            <button
              onClick={toggleVoiceInput}
              type="button"
              className={`absolute top-4 right-4 p-2.5 rounded-xl border transition-all ${
                isListening
                  ? 'bg-red-500 text-white border-red-400 animate-pulse shadow-lg shadow-red-500/40'
                  : 'bg-gray-900/90 text-gray-400 hover:text-white border-gray-700 hover:border-gray-600'
              }`}
              title={isListening ? 'Listening... click to stop' : 'Click to speak your situation'}
            >
              {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>
          </div>

          {isListening && (
            <div className="flex items-center gap-2 text-xs text-red-400 font-medium animate-pulse">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              Listening to voice input... speak clearly into your microphone.
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/50 text-xs text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-gray-400 flex items-center gap-1.5">
              <span>Characters: {situation.length} / 2000</span>
              {userLocation && (
                <>
                  <span className="text-gray-600">•</span>
                  <span className="text-emerald-400">GPS Coordinates Attached</span>
                </>
              )}
            </div>

            <button
              onClick={() => handleAnalyze()}
              disabled={loading || situation.trim().length === 0}
              className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white text-sm font-bold tracking-wide shadow-xl shadow-indigo-600/30 transition transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Activity className="w-4 h-4 animate-spin" />
                  <span>Evaluating Risk Factors...</span>
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  <span className="uppercase tracking-wider font-extrabold">Analyze Situation</span>
                </>
              )}
            </button>
          </div>

          {/* Demo Scenario Pills for Hackathon Judges */}
          <DemoScenarioPills onSelectScenario={handleSelectScenario} />
        </div>
      </div>

      {/* Live Risk Analysis Output Section */}
      {assessment && (
        <div className="space-y-6 animate-fadeIn">
          {/* Prominent High/Critical Risk Banner */}
          <ElevatedRiskBanner
            riskLevel={assessment.risk_level}
            riskScore={assessment.risk_score}
            onNotifyContacts={() => setIsNotifyModalOpen(true)}
            onFindSafePlaces={() => setActiveTab('places')}
          />

          {/* Risk Gauge & Telemetry */}
          <RiskGauge
            score={assessment.risk_score}
            level={assessment.risk_level}
            confidence={assessment.confidence}
            engine={assessment.engine_used}
          />

          {/* Action Checklist & Detected Risk Factors */}
          <ActionChecklist
            summary={assessment.summary}
            riskFactors={assessment.risk_factors}
            recommendedActions={assessment.recommended_actions}
            riskLevel={assessment.risk_level}
          />
        </div>
      )}

      {/* Quick Dashboard Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => setActiveTab('contacts')}
          className="p-5 rounded-2xl glass-panel border border-gray-800 hover:border-indigo-500/50 cursor-pointer transition group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-xs text-indigo-400 font-semibold group-hover:translate-x-1 transition">
              Manage →
            </span>
          </div>
          <h4 className="font-heading text-sm font-bold text-white">Emergency Contacts</h4>
          <p className="text-xs text-gray-400 mt-1">Configure trusted persons for 1-click dispatch alerts.</p>
        </div>

        <div
          onClick={() => setActiveTab('places')}
          className="p-5 rounded-2xl glass-panel border border-gray-800 hover:border-emerald-500/50 cursor-pointer transition group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition">
              <Navigation className="w-5 h-5" />
            </div>
            <span className="text-xs text-emerald-400 font-semibold group-hover:translate-x-1 transition">
              Explore →
            </span>
          </div>
          <h4 className="font-heading text-sm font-bold text-white">Find Safe Places</h4>
          <p className="text-xs text-gray-400 mt-1">Locate nearby 24/7 police, ER trauma centers, and campus safety.</p>
        </div>

        <div
          onClick={() => setActiveTab('history')}
          className="p-5 rounded-2xl glass-panel border border-gray-800 hover:border-purple-500/50 cursor-pointer transition group"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition">
              <History className="w-5 h-5" />
            </div>
            <span className="text-xs text-purple-400 font-semibold group-hover:translate-x-1 transition">
              Review →
            </span>
          </div>
          <h4 className="font-heading text-sm font-bold text-white">Situation History</h4>
          <p className="text-xs text-gray-400 mt-1">Audit previous risk assessments, filters, and safety records.</p>
        </div>
      </div>

      {/* "How GuardianAI Works" Architecture Pipeline */}
      <PipelineExplainer />

      {/* Notification Dispatch Modal */}
      <NotificationModal
        isOpen={isNotifyModalOpen}
        onClose={() => setIsNotifyModalOpen(false)}
        riskLevel={assessment?.risk_level || 'CRITICAL'}
        riskScore={assessment?.risk_score || 85}
        situationText={situation}
      />
    </div>
  );
}
