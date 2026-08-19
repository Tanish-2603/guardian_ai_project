import React from 'react';
import { Sparkles, ShieldCheck, AlertCircle, AlertTriangle, Flame } from 'lucide-react';

const PRESET_SCENARIOS = [
  {
    id: 's1',
    level: 'LOW',
    title: 'Scenario 1: Low Risk',
    badgeText: 'Low Risk',
    prompt: 'I am walking home from college during the evening.',
    expected: 'LOW (Score ~15-25)',
    icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />,
    style: 'hover:border-emerald-500/50 hover:bg-emerald-950/20 text-emerald-300 border-emerald-500/30',
  },
  {
    id: 's2',
    level: 'MEDIUM',
    title: 'Scenario 2: Medium Risk',
    badgeText: 'Medium Risk',
    prompt: 'I am alone in an unfamiliar area and it is getting late.',
    expected: 'MEDIUM (Score ~35-55)',
    icon: <AlertCircle className="w-3.5 h-3.5 text-amber-400" />,
    style: 'hover:border-amber-500/50 hover:bg-amber-950/20 text-amber-300 border-amber-500/30',
  },
  {
    id: 's3',
    level: 'HIGH',
    title: 'Scenario 3: High Risk',
    badgeText: 'High Risk',
    prompt: 'I think someone has been following me for several minutes.',
    expected: 'HIGH (Score ~65-75)',
    icon: <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />,
    style: 'hover:border-orange-500/50 hover:bg-orange-950/20 text-orange-300 border-orange-500/30',
  },
  {
    id: 's4',
    level: 'CRITICAL',
    title: 'Scenario 4: Critical Risk',
    badgeText: 'Critical Risk',
    prompt: 'I am being threatened and I feel that I may be in immediate danger.',
    expected: 'CRITICAL (Score ~85-95)',
    icon: <Flame className="w-3.5 h-3.5 text-red-400" />,
    style: 'hover:border-red-500/50 hover:bg-red-950/20 text-red-300 border-red-500/30',
  },
];

export default function DemoScenarioPills({ onSelectScenario }) {
  return (
    <div className="p-4 rounded-xl bg-gray-900/60 border border-gray-800/80 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
            Hackathon Demo Scenarios (One-Click Test)
          </span>
        </div>
        <span className="text-[11px] text-gray-400">Click any scenario to prefill & analyze</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {PRESET_SCENARIOS.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelectScenario(item.prompt)}
            className={`flex flex-col items-start p-2.5 rounded-xl bg-gray-950/70 border transition-all text-left group ${item.style}`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="flex items-center gap-1 text-[11px] font-bold">
                {item.icon}
                {item.badgeText}
              </span>
              <span className="text-[10px] text-gray-400 font-mono">1-Click</span>
            </div>
            <p className="text-xs text-gray-300 line-clamp-2 italic group-hover:text-white transition">
              "{item.prompt}"
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
