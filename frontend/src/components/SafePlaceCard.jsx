import React from 'react';
import { Shield, PhoneCall, Navigation, Clock, Building2, Flame, Cross, Radio } from 'lucide-react';

export default function SafePlaceCard({ place }) {
  const getCategoryMeta = () => {
    switch (place.type) {
      case 'police':
        return {
          icon: <Shield className="w-4 h-4 text-blue-400" />,
          badgeBg: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        };
      case 'hospital':
        return {
          icon: <Cross className="w-4 h-4 text-rose-400" />,
          badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        };
      case 'campus_security':
        return {
          icon: <Radio className="w-4 h-4 text-indigo-400" />,
          badgeBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
        };
      case 'fire_station':
        return {
          icon: <Flame className="w-4 h-4 text-orange-400" />,
          badgeBg: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
        };
      default:
        return {
          icon: <Building2 className="w-4 h-4 text-emerald-400" />,
          badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        };
    }
  };

  const meta = getCategoryMeta();

  return (
    <div className="p-4 rounded-2xl glass-panel border border-gray-800/90 hover:border-gray-700 transition flex flex-col justify-between space-y-3">
      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between gap-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeBg}`}>
            {meta.icon}
            {place.category}
          </span>
          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/30">
            {place.distance_text || `${place.distance_miles} mi`}
          </span>
        </div>

        {/* Place Name & Tier */}
        <h4 className="font-heading text-sm font-bold text-white mt-2 leading-snug">
          {place.name}
        </h4>
        <p className="text-[11px] text-gray-400 mt-1">{place.address}</p>

        {/* Safety Tier Pill */}
        <div className="mt-2 text-[10px] text-indigo-300 bg-indigo-950/40 px-2 py-1 rounded-lg border border-indigo-800/40">
          🛡️ {place.safety_tier || 'Verified Public Safety Zone'}
        </div>
      </div>

      {/* Footer Info & Actions */}
      <div className="pt-2 border-t border-gray-800/80 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-gray-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <strong className="text-gray-300">{place.hours}</strong>
          </span>
          <span className="text-gray-500 font-mono text-[10px]">{place.phone}</span>
        </div>

        <div className="flex items-center gap-2 pt-1">
          {/* Navigation Route Link */}
          <a
            href={place.map_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name + ' ' + place.address)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Route Now</span>
          </a>

          {/* Call Dialer */}
          {place.phone && (
            <a
              href={`tel:${place.phone.split('/')[0].replace(/[^0-9]/g, '')}`}
              className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-200 border border-gray-700 text-xs font-semibold transition"
              title="Call Facility"
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
              <span>Call</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
