import React from 'react';
import { ShieldCheck, AlertCircle, AlertTriangle, Flame, Activity } from 'lucide-react';

export default function RiskGauge({ score = 0, level = 'LOW', confidence = 0.90, engine = 'gemini' }) {
  // Determine color scheme based on level
  const getConfig = () => {
    switch (level) {
      case 'CRITICAL':
        return {
          textColor: 'text-red-400',
          strokeColor: '#EF4444',
          bgColor: 'bg-red-950/40',
          borderColor: 'border-red-500/40',
          badgeBg: 'bg-red-500/20 text-red-300 border-red-500/40',
          icon: <Flame className="w-5 h-5 text-red-400 animate-bounce" />,
          glowClass: 'glass-panel-glow-critical',
          label: 'CRITICAL RISK',
          sub: 'Urgent Personal Safety Hazard',
        };
      case 'HIGH':
        return {
          textColor: 'text-orange-400',
          strokeColor: '#F97316',
          bgColor: 'bg-orange-950/40',
          borderColor: 'border-orange-500/40',
          badgeBg: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
          icon: <AlertTriangle className="w-5 h-5 text-orange-400" />,
          glowClass: 'glass-panel-glow-high',
          label: 'HIGH RISK',
          sub: 'Elevated Threat Indicators Detected',
        };
      case 'MEDIUM':
        return {
          textColor: 'text-amber-400',
          strokeColor: '#F59E0B',
          bgColor: 'bg-amber-950/30',
          borderColor: 'border-amber-500/30',
          badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          icon: <AlertCircle className="w-5 h-5 text-amber-400" />,
          glowClass: 'glass-panel-glow-medium',
          label: 'MEDIUM RISK',
          sub: 'Sub-optimal Environment / Heightened Caution',
        };
      default:
        return {
          textColor: 'text-emerald-400',
          strokeColor: '#10B981',
          bgColor: 'bg-emerald-950/30',
          borderColor: 'border-emerald-500/30',
          badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
          glowClass: 'glass-panel-glow-low',
          label: 'LOW RISK',
          sub: 'Standard Baseline / Routine Activity',
        };
    }
  };

  const config = getConfig();
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  // Arc 75% circle for speedometer feel
  const arcLength = circumference * 0.75;
  const strokeDashoffset = arcLength - (arcLength * Math.min(Math.max(score, 0), 100)) / 100;

  return (
    <div className={`relative p-6 rounded-2xl glass-panel ${config.glowClass} transition-all duration-500`}>
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Left: Animated Radial Gauge */}
        <div className="relative flex flex-col items-center justify-center">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-135" viewBox="0 0 160 160">
              {/* Background Track */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                className="text-gray-800"
                strokeWidth="12"
                stroke="currentColor"
                fill="transparent"
                strokeDasharray={`${arcLength} ${circumference}`}
                strokeLinecap="round"
              />
              {/* Value Arc */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke={config.strokeColor}
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={`${arcLength} ${circumference}`}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>

            {/* Inner Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className={`font-heading text-4xl font-extrabold tracking-tight ${config.textColor}`}>
                {score}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Score / 100
              </span>
            </div>
          </div>

          {/* Scale Legend */}
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-gray-500 mt-[-10px]">
            <span className="text-emerald-500">0</span>
            <span className="w-4 h-[2px] bg-gray-800 rounded"></span>
            <span className="text-amber-500">30</span>
            <span className="w-4 h-[2px] bg-gray-800 rounded"></span>
            <span className="text-orange-500">60</span>
            <span className="w-4 h-[2px] bg-gray-800 rounded"></span>
            <span className="text-red-500">100</span>
          </div>
        </div>

        {/* Right: Risk Classification & Telemetry */}
        <div className="flex-1 space-y-3 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${config.badgeBg}`}>
              {config.icon}
              {config.label}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-gray-800/80 text-gray-300 text-[11px] font-medium border border-gray-700">
              Confidence: {Math.round(confidence * 100)}%
            </span>
            <span className="px-2.5 py-1 rounded-full bg-indigo-950/40 text-indigo-300 text-[11px] font-medium border border-indigo-800/40">
              {engine === 'gemini' ? 'Gemini 1.5 Analysis' : 'Guardian Safety Engine'}
            </span>
          </div>

          <div>
            <h3 className={`text-lg font-bold ${config.textColor}`}>
              {config.sub}
            </h3>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              Calculated using contextual multi-factor threat indicators, isolation metrics, and urgency signals.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-gray-800/60 text-xs">
            <div className="p-2 rounded-lg bg-gray-900/60 border border-gray-800">
              <span className="text-[10px] text-gray-500 uppercase block">Low Threshold</span>
              <span className="font-semibold text-emerald-400">0 – 29</span>
            </div>
            <div className="p-2 rounded-lg bg-gray-900/60 border border-gray-800">
              <span className="text-[10px] text-gray-500 uppercase block">Medium</span>
              <span className="font-semibold text-amber-400">30 – 59</span>
            </div>
            <div className="p-2 rounded-lg bg-gray-900/60 border border-gray-800">
              <span className="text-[10px] text-gray-500 uppercase block">High</span>
              <span className="font-semibold text-orange-400">60 – 79</span>
            </div>
            <div className="p-2 rounded-lg bg-gray-900/60 border border-gray-800">
              <span className="text-[10px] text-gray-500 uppercase block">Critical</span>
              <span className="font-semibold text-red-400">80 – 100</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
