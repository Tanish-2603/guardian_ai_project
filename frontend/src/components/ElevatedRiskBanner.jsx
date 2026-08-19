import React from 'react';
import { AlertOctagon, PhoneCall, BellRing, MapPin, ShieldAlert, ArrowRight } from 'lucide-react';

export default function ElevatedRiskBanner({
  riskLevel,
  riskScore,
  onNotifyContacts,
  onFindSafePlaces,
}) {
  const isCritical = riskLevel === 'CRITICAL';
  const isHigh = riskLevel === 'HIGH';

  if (!isCritical && !isHigh) return null;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-5 md:p-6 transition-all duration-500 border ${
        isCritical
          ? 'bg-gradient-to-br from-red-950/90 via-red-900/60 to-gray-900 border-red-500/60 shadow-2xl shadow-red-950/80 animate-pulse-fast'
          : 'bg-gradient-to-br from-orange-950/80 via-orange-900/50 to-gray-900 border-orange-500/50 shadow-xl shadow-orange-950/60'
      }`}
    >
      {/* Background Accent Lines */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 rounded-full bg-red-500/10 blur-2xl pointer-events-none"></div>

      <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        {/* Left Info */}
        <div className="flex items-start gap-4">
          <div
            className={`p-3 rounded-xl ${
              isCritical
                ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-bounce'
                : 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
            }`}
          >
            <ShieldAlert className="w-7 h-7" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-extrabold tracking-wider px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/40">
                {isCritical ? 'CRITICAL ALERT' : 'ELEVATED RISK'}
              </span>
              <span className="text-xs text-gray-300 font-medium">
                Score: <strong className="text-white font-bold">{riskScore}/100</strong>
              </span>
            </div>

            <h2 className="text-xl font-heading font-extrabold text-white mt-1">
              {isCritical
                ? 'Immediate Safety Precautions Recommended'
                : 'Elevated Risk Detected — Maintain High Awareness'}
            </h2>

            <p className="text-xs text-gray-300 mt-1 max-w-2xl leading-relaxed">
              {isCritical
                ? 'Your situation contains signs of potential imminent danger. Please move immediately toward a populated, well-lit area and engage safety contacts.'
                : 'Indicators suggest suspicious or isolating circumstances. We strongly recommend notifying trusted contacts and reviewing nearby safe locations.'}
            </p>
          </div>
        </div>

        {/* Right Emergency Quick-Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Notify Trusted Contacts */}
          <button
            onClick={onNotifyContacts}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-red-600/40 transition transform active:scale-95"
          >
            <BellRing className="w-4 h-4 animate-spin-slow" />
            Notify Trusted Contact
          </button>

          {/* Safe Places Radar */}
          <button
            onClick={onFindSafePlaces}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900/90 hover:bg-gray-800 text-gray-100 hover:text-white border border-gray-700 text-xs font-semibold shadow transition transform active:scale-95"
          >
            <MapPin className="w-4 h-4 text-indigo-400" />
            Find Safe Places
          </button>

          {/* Emergency 911 Trigger */}
          <a
            href="tel:911"
            className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-700/60 text-xs font-bold transition"
            title="Call Emergency Services"
          >
            <PhoneCall className="w-3.5 h-3.5 text-red-400" />
            Call 911
          </a>
        </div>
      </div>
    </div>
  );
}
