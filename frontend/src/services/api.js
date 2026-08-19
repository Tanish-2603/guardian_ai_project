const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

/**
 * Common fetch helper with error handling
 */
async function fetchJson(endpoint, options = {}) {
  const token = localStorage.getItem('guardian_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      let errorData;
      try {
        errorData = await res.json();
      } catch (e) {
        errorData = { detail: res.statusText || 'Server Error' };
      }
      throw new Error(errorData.detail || 'An unexpected error occurred.');
    }

    return await res.json();
  } catch (err) {
    console.error(`API Error on ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Health & Subsystem status
  getHealth: () => fetchJson('/health'),

  // Emergency Situation Analysis
  analyzeSituation: (situation, location = null, userId = 'demo_user') =>
    fetchJson('/analyze', {
      method: 'POST',
      body: JSON.stringify({ situation, location, user_id: userId }),
    }),

  // Emergency Contacts
  getContacts: (userId = 'demo_user') => fetchJson(`/contacts?user_id=${userId}`),
  addContact: (contactData, userId = 'demo_user') =>
    fetchJson(`/contacts?user_id=${userId}`, {
      method: 'POST',
      body: JSON.stringify(contactData),
    }),
  deleteContact: (contactId, userId = 'demo_user') =>
    fetchJson(`/contacts/${contactId}?user_id=${userId}`, {
      method: 'DELETE',
    }),
  notifyContacts: (payload, userId = 'demo_user') =>
    fetchJson(`/notify-contact?user_id=${userId}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Safe Places
  getSafePlaces: (lat = null, lng = null, radius = 5.0) => {
    let query = `?radius=${radius}`;
    if (lat !== null && lng !== null) {
      query += `&lat=${lat}&lng=${lng}`;
    }
    return fetchJson(`/safe-places${query}`);
  },

  // Situation History
  getHistory: (riskLevel = null, userId = 'demo_user') => {
    let query = `?user_id=${userId}`;
    if (riskLevel && riskLevel !== 'ALL') {
      query += `&risk_level=${riskLevel}`;
    }
    return fetchJson(`/history${query}`);
  },
  getHistoryDetail: (id, userId = 'demo_user') => fetchJson(`/history/${id}?user_id=${userId}`),
  deleteHistoryItem: (id) => fetchJson(`/history/${id}`, { method: 'DELETE' }),

  // Authentication
  login: (credentials) =>
    fetchJson('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  register: (userData) =>
    fetchJson('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),
  getCurrentUser: () => fetchJson('/auth/me'),
};
