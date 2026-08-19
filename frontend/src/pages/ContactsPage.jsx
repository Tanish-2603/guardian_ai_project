import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Trash2, BellRing, Phone, Mail, CheckCircle2, Star, AlertTriangle, Shield } from 'lucide-react';
import { api } from '../services/api';
import NotificationModal from '../components/NotificationModal';

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredMethod, setPreferredMethod] = useState('SMS');
  const [isPrimary, setIsPrimary] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    setLoading(true);
    try {
      const data = await api.getContacts();
      setContacts(data.items || []);
    } catch (e) {
      console.error('Error fetching contacts:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    if (!name || !relationship || !phone) {
      setFormError('Name, relationship, and phone number are required.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      const newContact = await api.addContact({
        name: name.trim(),
        relationship: relationship.trim(),
        phone: phone.trim(),
        email: email ? email.trim() : null,
        preferred_method: preferredMethod,
        is_primary: isPrimary,
      });

      setContacts((prev) => [newContact, ...prev]);
      // Reset form
      setName('');
      setRelationship('');
      setPhone('');
      setEmail('');
      setIsPrimary(false);
      setShowAddForm(false);
    } catch (err) {
      setFormError(err.message || 'Failed to add contact.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteContact = async (id) => {
    if (!confirm('Are you sure you want to remove this emergency contact?')) return;
    try {
      await api.deleteContact(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert(err.message || 'Could not delete contact.');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl glass-panel border border-gray-800">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/20">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-white">
              Emergency & Trusted Contacts
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Contacts automatically notified during HIGH or CRITICAL risk evaluations.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsNotifyModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-700/60 text-red-300 text-xs font-bold transition shadow-md"
          >
            <BellRing className="w-4 h-4 text-red-400" />
            Test Alert Dispatch
          </button>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition"
          >
            <UserPlus className="w-4 h-4" />
            {showAddForm ? 'Close Form' : 'Add Contact'}
          </button>
        </div>
      </div>

      {/* Add Contact Form Modal/Drawer */}
      {showAddForm && (
        <div className="p-6 rounded-2xl glass-panel border border-indigo-500/30 space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-gray-800">
            <h3 className="font-heading text-base font-bold text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-indigo-400" />
              Register New Trusted Contact
            </h3>
            <span className="text-xs text-gray-400">Stored securely in MongoDB Atlas</span>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-xs text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleAddContact} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-gray-400 font-semibold uppercase tracking-wider mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sarah Chen"
                className="w-full p-3 rounded-xl bg-gray-950/80 border border-gray-800 text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-gray-400 font-semibold uppercase tracking-wider mb-1">
                Relationship *
              </label>
              <input
                type="text"
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                placeholder="e.g. Roommate / Mom / Brother / Friend"
                className="w-full p-3 rounded-xl bg-gray-950/80 border border-gray-800 text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-gray-400 font-semibold uppercase tracking-wider mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +1 (555) 234-5678"
                className="w-full p-3 rounded-xl bg-gray-950/80 border border-gray-800 text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-gray-400 font-semibold uppercase tracking-wider mb-1">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. sarah@example.com"
                className="w-full p-3 rounded-xl bg-gray-950/80 border border-gray-800 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-gray-400 font-semibold uppercase tracking-wider mb-1">
                Preferred Alert Method
              </label>
              <select
                value={preferredMethod}
                onChange={(e) => setPreferredMethod(e.target.value)}
                className="w-full p-3 rounded-xl bg-gray-950/80 border border-gray-800 text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="SMS">SMS Message (Fastest)</option>
                <option value="EMAIL">Email Dispatch</option>
                <option value="BOTH">Both SMS & Email</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                id="is_primary"
                checked={isPrimary}
                onChange={(e) => setIsPrimary(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
              <label htmlFor="is_primary" className="text-gray-300 font-medium cursor-pointer">
                Set as Primary Emergency Responder
              </label>
            </div>

            <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md transition disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Save Emergency Contact'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Contact Cards Grid */}
      {loading ? (
        <div className="p-12 text-center text-gray-400 text-xs">Loading emergency contacts...</div>
      ) : contacts.length === 0 ? (
        <div className="p-12 rounded-3xl glass-panel border border-gray-800 text-center space-y-3">
          <Users className="w-10 h-10 text-gray-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Emergency Contacts Registered</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            Add trusted friends, family, or roommates so GuardianAI can dispatch alerts when danger is detected.
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow"
          >
            Add First Contact
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contacts.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-2xl glass-panel border border-gray-800 hover:border-gray-700 transition flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                    <h3 className="font-heading text-base font-bold text-white">{c.name}</h3>
                  </div>

                  {c.is_primary && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                      <Star className="w-3 h-3 fill-amber-400" />
                      Primary
                    </span>
                  )}
                </div>

                <span className="inline-block mt-1 px-2.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-[11px] font-medium text-indigo-300">
                  {c.relationship}
                </span>

                <div className="space-y-1.5 mt-3 text-xs text-gray-300">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-gray-500" />
                    <span className="font-mono">{c.phone}</span>
                  </div>
                  {c.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-gray-500" />
                      <span className="truncate">{c.email}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-gray-800/80 flex items-center justify-between text-xs">
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                  Method: <strong className="text-gray-300">{c.preferred_method}</strong>
                </span>

                <button
                  onClick={() => handleDeleteContact(c.id)}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-950/30 transition"
                  title="Remove Contact"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Notification Modal Trigger */}
      <NotificationModal
        isOpen={isNotifyModalOpen}
        onClose={() => setIsNotifyModalOpen(false)}
        riskLevel="TEST / DEMO"
        riskScore={90}
        situationText="Manual Contact Dispatch Test"
      />
    </div>
  );
}
