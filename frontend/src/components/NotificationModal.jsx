import React, { useState, useEffect } from 'react';
import { X, Send, BellRing, CheckCircle, ShieldAlert, MapPin, Users, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';

export default function NotificationModal({
  isOpen,
  onClose,
  riskLevel = 'CRITICAL',
  riskScore = 85,
  situationText = '',
}) {
  const [contacts, setContacts] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [customMsg, setCustomMsg] = useState('');
  const [includeLocation, setIncludeLocation] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dispatchResult, setDispatchResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadContacts();
      getUserCoords();
      setDispatchResult(null);
      setError('');
    }
  }, [isOpen]);

  const loadContacts = async () => {
    try {
      const data = await api.getContacts();
      setContacts(data.items || []);
      // Select all contacts by default
      setSelectedIds((data.items || []).map((c) => c.id));
    } catch (e) {
      console.warn('Could not load contacts for modal:', e);
    }
  };

  const getUserCoords = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        (err) => console.log('Location permission not granted', err),
        { timeout: 5000 }
      );
    }
  };

  const toggleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((x) => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSendDispatch = async () => {
    if (selectedIds.length === 0) {
      setError('Please select at least one contact to notify.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        contact_ids: selectedIds,
        custom_message: customMsg || 'I may be in an unsafe situation and am sharing my status with you.',
        include_location: includeLocation,
        latitude: userLocation?.latitude || 37.7749,
        longitude: userLocation?.longitude || -122.4194,
        address: userLocation ? `${userLocation.latitude.toFixed(4)}, ${userLocation.longitude.toFixed(4)}` : 'Downtown Metro Center',
      };

      const result = await api.notifyContacts(payload);
      setDispatchResult(result);
    } catch (err) {
      setError(err.message || 'Failed to dispatch notification.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-xl rounded-2xl glass-panel border border-gray-700 p-6 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-white flex items-center gap-2">
                Emergency Alert Dispatcher
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/40">
                  {riskLevel}
                </span>
              </h3>
              <p className="text-xs text-gray-400">
                Instantly alert trusted contacts with emergency telemetry and live coordinates.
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

        {/* Content */}
        {!dispatchResult ? (
          <div className="space-y-4 pt-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-xs text-red-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Recipient Selection */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block mb-2">
                Select Trusted Contacts ({selectedIds.length}/{contacts.length} Selected)
              </label>

              {contacts.length === 0 ? (
                <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 text-xs text-gray-400 text-center">
                  No emergency contacts found.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                  {contacts.map((c) => {
                    const isSelected = selectedIds.includes(c.id);
                    return (
                      <div
                        key={c.id}
                        onClick={() => toggleSelect(c.id)}
                        className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition ${
                          isSelected
                            ? 'bg-indigo-950/40 border-indigo-500/50 text-white'
                            : 'bg-gray-900/50 border-gray-800 text-gray-400 hover:border-gray-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                              isSelected
                                ? 'bg-indigo-600 border-indigo-400 text-white'
                                : 'border-gray-600'
                            }`}
                          >
                            {isSelected && <CheckCircle className="w-3 h-3" />}
                          </div>
                          <div className="truncate">
                            <span className="text-xs font-bold block truncate">{c.name}</span>
                            <span className="text-[10px] text-gray-400">{c.relationship} • {c.phone}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Location Attachment Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-900/60 border border-gray-800 text-xs">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <div>
                  <span className="font-semibold text-gray-200 block">Attach Live GPS Coordinates</span>
                  <span className="text-[11px] text-gray-400">
                    {userLocation
                      ? `GPS Lat: ${userLocation.latitude.toFixed(4)}, Lng: ${userLocation.longitude.toFixed(4)}`
                      : 'Approximate Metro Center location attached'}
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={includeLocation}
                onChange={(e) => setIncludeLocation(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            {/* Custom Message Field */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block mb-1">
                Custom Message (Optional)
              </label>
              <textarea
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                placeholder="Example: I'm by the north library stairs and feeling unsafe. Calling you shortly..."
                rows={2}
                className="w-full p-3 rounded-xl bg-gray-950/80 border border-gray-800 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Simulated Mode Banner */}
            <div className="p-2.5 rounded-xl bg-indigo-950/30 border border-indigo-800/40 text-[11px] text-indigo-300 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-indigo-400 flex-shrink-0" />
              <span>
                <strong>Hackathon Safety Mode:</strong> Dispatches safely with full telemetry, recipient logs, and message payloads without sending unverified real-world SMS fees.
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSendDispatch}
                disabled={loading || selectedIds.length === 0}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 transition disabled:opacity-50"
              >
                {loading ? (
                  <span>Dispatching...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Emergency Dispatch</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Dispatch Success Receipt */
          <div className="space-y-4 pt-4 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center animate-bounce">
              <CheckCircle className="w-6 h-6" />
            </div>

            <div>
              <h4 className="font-heading text-lg font-bold text-white">
                Emergency Alert Dispatched!
              </h4>
              <p className="text-xs text-emerald-400 font-semibold mt-0.5">
                {dispatchResult.dispatched_count} Contact(s) Notified • Mode: {dispatchResult.mode}
              </p>
            </div>

            {/* Payload preview box */}
            <div className="p-3.5 rounded-xl bg-gray-950/80 border border-gray-800 text-left text-xs space-y-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Dispatched SMS Payload:
              </span>
              <p className="font-mono text-gray-200 text-[11px] bg-gray-900 p-2.5 rounded-lg border border-gray-800 break-words">
                {dispatchResult.message}
              </p>
              <div className="text-[11px] text-gray-400">
                Timestamp: {new Date(dispatchResult.timestamp).toLocaleTimeString()}
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-md"
            >
              Done & Return to Safety Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
