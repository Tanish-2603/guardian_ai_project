import React, { useState } from 'react';
import { Network, MessageSquare, Cpu, Layers, Gauge, ShieldCheck, Send, ChevronDown, ChevronUp } from 'lucide-react';

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Natural Input',
    sub: 'Text & Voice Ingestion',
    desc: 'Captures raw natural language through direct typing or Web Speech speech-to-text.',
    icon: <MessageSquare className="w-4 h-4 text-indigo-400" />,
  },
  {
    step: '02',
    title: 'Context Engine',
    sub: 'Gemini 1.5 / Multi-Factor',
    desc: 'Evaluates isolation, pursuit, environment, timeline, and urgency factors without keywords alone.',
    icon: <Cpu className="w-4 h-4 text-purple-400" />,
  },
  {
    step: '03',
    title: 'Threat Detection',
    sub: 'Risk Factor Extraction',
    desc: 'Identifies compounding risk indicators (e.g. stalker proximity + dark route + isolated path).',
    icon: <Layers className="w-4 h-4 text-pink-400" />,
  },
  {
    step: '04',
    title: 'Score Calibration',
    sub: '0–100 Risk Classification',
    desc: 'Computes calibrated risk score mapping strictly to LOW, MEDIUM, HIGH, or CRITICAL levels.',
    icon: <Gauge className="w-4 h-4 text-amber-400" />,
  },
  {
    step: '05',
    title: 'De-Escalation Steps',
    sub: 'Actionable Safety Guidance',
    desc: 'Delivers calm, practical, non-confrontational immediate moves (well-lit hubs, public areas).',
    icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
  },
  {
    step: '06',
    title: 'Emergency Dispatch',
    sub: 'Trusted Alerts & Safe Havens',
    desc: 'Automatically prepares SMS/telemetry dispatches and routes to nearest verified police/ERs.',
    icon: <Send className="w-4 h-4 text-rose-400" />,
  },
];

export default function PipelineExplainer() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-2xl glass-panel border border-gray-800/90 overflow-hidden transition-all">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 px-6 bg-gray-900/40 hover:bg-gray-900/70 transition text-left"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Network className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-heading text-sm font-bold text-white flex items-center gap-2">
              How GuardianAI Works
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Hackathon Architecture Pipeline
              </span>
            </h4>
            <p className="text-[11px] text-gray-400">
              End-to-end multi-factor reasoning lifecycle from situation ingestion to trusted dispatch.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-indigo-400 font-semibold">
          <span>{isOpen ? 'Hide Pipeline' : 'View Architecture'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-6 border-t border-gray-800 bg-gray-950/40 space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {PIPELINE_STEPS.map((item, idx) => (
              <div
                key={item.step}
                className="relative p-3.5 rounded-xl bg-gray-900/60 border border-gray-800/80 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-extrabold text-indigo-400 font-mono">
                      {item.step}
                    </span>
                    <div className="p-1.5 rounded-lg bg-gray-800 border border-gray-700">
                      {item.icon}
                    </div>
                  </div>
                  <h5 className="text-xs font-bold text-white">{item.title}</h5>
                  <span className="text-[10px] text-gray-400 block font-medium mb-1.5">
                    {item.sub}
                  </span>
                  <p className="text-[11px] text-gray-400 leading-snug">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-indigo-950/20 border border-indigo-800/40 text-xs text-indigo-200/90 leading-relaxed flex items-start gap-2.5">
            <span className="font-bold text-indigo-400">Ethical Safety Design:</span>
            <span>
              GuardianAI never encourages confrontation, pursuit, or dangerous investigation. All recommendations prioritize calm de-escalation, rapid transit to high-visibility public havens, and immediate alerts to verified trusted contacts and law enforcement.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
