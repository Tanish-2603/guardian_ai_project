import React, { useState } from 'react';
import { CheckCircle2, Circle, AlertCircle, Copy, Check, Info, Shield, Share2 } from 'lucide-react';

export default function ActionChecklist({
  summary,
  riskFactors = [],
  recommendedActions = [],
  riskLevel = 'LOW',
}) {
  const [completedMap, setCompletedMap] = useState({});
  const [copied, setCopied] = useState(false);

  const toggleAction = (idx) => {
    setCompletedMap((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const copySafetyPlan = () => {
    const text = `[GuardianAI Safety Plan - Level: ${riskLevel}]\nSummary: ${summary}\n\nKey Risk Factors:\n${riskFactors
      .map((f, i) => `${i + 1}. ${f}`)
      .join('\n')}\n\nRecommended Actions:\n${recommendedActions
      .map((a, i) => `[ ] ${i + 1}. ${a}`)
      .join('\n')}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left Column: Summary & Detected Risk Factors */}
      <div className="p-6 rounded-2xl glass-panel border border-gray-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Info className="w-4 h-4" />
            </div>
            <h3 className="font-heading text-base font-bold text-white">
              Situational Assessment & Risk Factors
            </h3>
          </div>
        </div>

        {/* AI Summary Box */}
        <div className="p-3.5 rounded-xl bg-gray-900/80 border border-gray-800 text-xs text-gray-200 leading-relaxed">
          <span className="font-semibold text-indigo-400 block mb-1">Assessment Summary:</span>
          {summary || 'Analyzing current environment and safety indicators...'}
        </div>

        {/* Detected Factors Pills */}
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block mb-2">
            Detected Indicators ({riskFactors.length})
          </span>
          <div className="space-y-2">
            {riskFactors.map((factor, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-gray-950/60 border border-gray-800/80 text-xs text-gray-300"
              >
                <AlertCircle className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                <span className="leading-snug">{factor}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Practical De-Escalating Safety Checklist */}
      <div className="p-6 rounded-2xl glass-panel border border-gray-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Shield className="w-4 h-4" />
            </div>
            <h3 className="font-heading text-base font-bold text-white">
              Recommended Immediate Actions
            </h3>
          </div>

          <button
            onClick={copySafetyPlan}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-700 text-xs font-semibold text-gray-300 hover:text-white transition"
            title="Copy Safety Instructions"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-gray-400" />
                <span>Copy Plan</span>
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-gray-400">
          Safety-first, de-escalating steps. Click to check off actions as you execute them:
        </p>

        {/* Action Item List */}
        <div className="space-y-2.5">
          {recommendedActions.map((action, idx) => {
            const isCompleted = !!completedMap[idx];
            return (
              <div
                key={idx}
                onClick={() => toggleAction(idx)}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  isCompleted
                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300/80 line-through'
                    : 'bg-gray-900/60 hover:bg-gray-800/80 border-gray-800 text-gray-200 hover:border-gray-700'
                }`}
              >
                <div className="mt-0.5">
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Circle className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                <span className="text-xs font-medium leading-relaxed">{action}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
