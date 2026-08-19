# GuardianAI — AI Emergency Risk Detector

> **AI-Powered Real-Time Situational Risk Awareness, De-Escalation Guidance & Emergency Dispatch for Personal Safety.**

Built for safety-focused hackathons, **GuardianAI** is a full-stack, production-ready platform that analyzes natural language descriptions (or spoken voice input) of potentially unsafe situations, estimates calibrated risk levels, extracts compounding threat indicators, and delivers practical, non-confrontational safety next steps.

---

## 🌟 Key Features

### 1. 🛡️ Emergency Situation Analyzer
- **Multimodal Ingestion:** Accepts both freeform natural language text and live spoken speech via the **Web Speech API**.
- **Contextual Multi-Factor Engine:** Evaluates environmental factors, isolation, movement patterns, transit confinement, and escalation indicators rather than relying solely on simple keywords.
- **Calibrated Risk Gauge (0–100):**
  - 🟢 **LOW (0–29):** Routine travel / baseline activity.
  - 🟡 **MEDIUM (30–59):** Sub-optimal environments (unfamiliar areas, low light, isolation).
  - 🟠 **HIGH (60–79):** Active stalking, persistent pursuit, or vehicle confinement.
  - 🔴 **CRITICAL (80–100):** Imminent danger, threats, weapon presence, trapped exits, fire/medical emergencies.

### 2. ⚡ Prominent Emergency Alerts & Action Checklist
- **Elevated Risk Safety Banner:** Automatically surfaces when `HIGH` or `CRITICAL` risk is detected with 1-click panic actions (Emergency Services 911/112 dialer, Trusted Contact Dispatch, Safe Haven routing).
- **Interactive De-Escalation Checklist:** Practical steps to reach safety, checkable by the user with 1-click clipboard plan sharing.

### 3. 👥 Emergency & Trusted Contacts System
- Add, manage, and prioritize emergency contacts (Name, Relationship, Phone, Email, Preferred method).
- **Automated Dispatcher Modal:** Safely simulates SMS/telemetry dispatches with GPS coordinates and live situational summaries.

### 4. 📍 Safe Havens & Emergency Locations Radar
- Geolocation-assisted radar locating verified 24/7 safe zones (Police Precincts, Emergency Trauma Centers, Campus Security Blue-Lights, Transit Hubs, Fire Stations).
- Direct Google Maps navigation routing and click-to-call functionality.

### 5. 📜 Situation Audit History & Filters
- Persisted database history stored in MongoDB Atlas (with local resilient fallback).
- Filter records by risk severity (`ALL`, `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`) with search and inspection modals.

### 6. 🚀 Hackathon Presentation Mode
- **1-Click Demo Scenarios:** Instant testing pills for judges (Scenarios 1–4 from low to critical).
- **"How GuardianAI Works" Architecture Pipeline:** Interactive 6-step diagram illustrating the multi-factor reasoning lifecycle.

---

## 🏗️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons, Canvas Confetti, Web Speech API |
| **Backend** | Python 3.10+, FastAPI, Pydantic v2, Uvicorn, Python-JOSE (JWT), HTTPX |
| **Database** | MongoDB Atlas (Motor Async Driver) + Resilient Zero-Setup Local Storage Fallback |
| **AI Layer** | Google Gemini 1.5/2.0 Flash (`google-generativeai` / `google-genai`) + Built-in Contextual Safety Reasoning Engine |
| **Geolocation** | Google Places API / Curated Verified Geo-Distance Safety Directory |

---

## 📁 Project Structure

```
guardian-ai/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                  # FastAPI entrypoint, CORS & Lifespan
│   │   ├── config.py                # Pydantic Settings & environment variables
│   │   ├── database/
│   │   │   ├── __init__.py
│   │   │   └── connection.py        # Motor MongoDB Atlas & Local Fallback DB
│   │   ├── schemas/
│   │   │   ├── risk.py              # Pydantic models for risk assessment
│   │   │   ├── contact.py           # Emergency contact & dispatch schemas
│   │   │   └── auth.py              # User authentication schemas
│   │   ├── services/
│   │   │   ├── ai_service.py        # Gemini AI & Fallback Risk Engine
│   │   │   ├── notification_service.py # Emergency dispatch telemetry
│   │   │   └── places_service.py    # Safe havens radar & Google Places
│   │   ├── routes/
│   │   │   ├── analyze.py           # POST /api/analyze
│   │   │   ├── contacts.py          # GET, POST, DELETE /api/contacts & notify
│   │   │   ├── history.py           # GET /api/history & details
│   │   │   ├── places.py            # GET /api/safe-places
│   │   │   ├── auth.py              # POST /api/auth/register, login, me
│   │   │   └── health.py            # GET /api/health
│   │   └── utils/
│   │       └── security.py          # Password hashing & JWT tokens
│   ├── tests/
│   │   ├── test_risk_analysis.py    # Risk score & scenario unit tests
│   │   └── test_api_endpoints.py    # FastAPI REST integration tests
│   ├── requirements.txt
│   ├── .env.example
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx           # Top navigation & system status badges
│   │   │   ├── RiskGauge.jsx        # Circular SVG animated risk meter
│   │   │   ├── ElevatedRiskBanner.jsx # Emergency alert panel for high/critical
│   │   │   ├── ActionChecklist.jsx  # Interactive safety action plan
│   │   │   ├── DemoScenarioPills.jsx# 1-click test scenarios for judges
│   │   │   ├── PipelineExplainer.jsx# "How GuardianAI Works" visualizer
│   │   │   ├── NotificationModal.jsx# Emergency dispatch telemetry modal
│   │   │   ├── SafePlaceCard.jsx    # Verified safe spot cards with routing
│   │   │   └── SettingsModal.jsx    # Subsystem inspection modal
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx        # Main analyzer & voice input
│   │   │   ├── ContactsPage.jsx     # Emergency contact CRUD
│   │   │   ├── SafePlacesPage.jsx   # Safe haven radar
│   │   │   └── HistoryPage.jsx      # Assessment audit logs & modal
│   │   ├── services/
│   │   │   └── api.js               # API client service
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # State & health management
│   │   ├── App.jsx
│   │   ├── index.css                # Dark theme & glassmorphic styles
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── README.md
```

---

## ⚡ Quick Start Guide

### Prerequisites
- **Node.js** (v18+)
- **Python** (v3.10+)

### 1. Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Backend will be accessible at: `http://127.0.0.1:8000` (API Docs at `http://127.0.0.1:8000/docs`).

### 2. Frontend Setup

In a separate terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

Frontend will be accessible at: `http://127.0.0.1:5173`.

---

## ⚙️ Environment Variables (`.env`)

Configure `backend/.env` for live external cloud providers:

```ini
# Server Settings
PORT=8000
HOST=0.0.0.0
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

# Database (MongoDB Atlas)
# Leave empty to run with GuardianAI's built-in resilient local storage!
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/
MONGODB_DB_NAME=guardian_ai

# Google Gemini API Key
# Leave empty to run with GuardianAI's built-in safety reasoning engine!
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash

# Google Maps Platform API Key (Optional)
GOOGLE_MAPS_API_KEY=your_google_maps_key_here

# JWT Security
JWT_SECRET=guardian_ai_super_secret_jwt_key_hackathon_2026_demo
```

> **Note on Zero-Configuration Mode:** If you do not provide API keys or a MongoDB connection string, GuardianAI automatically runs using its built-in rule-weighted contextual reasoning engine and resilient local database store. **It will never crash or fail to demonstrate!**

---

## 🧪 Running Automated Tests

Run the complete backend test suite:

```bash
cd backend
python -m pytest -v
```

Tests verify:
- Scenario 1 (Low Risk) classification & threshold bounding.
- Scenario 2 (Medium Risk) environmental indicator detection.
- Scenario 3 (High Risk) stalking/following escalation & contact trigger.
- Scenario 4 (Critical Risk) threat detection & immediate response.
- REST API CRUD operations (`/api/health`, `/api/analyze`, `/api/contacts`, `/api/safe-places`, `/api/history`).

---

## 📡 REST API Documentation

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Subsystem health, AI engine status, and DB telemetry |
| `POST` | `/api/analyze` | Evaluates situation text & returns structured risk assessment |
| `GET` | `/api/contacts` | Lists registered emergency contacts |
| `POST` | `/api/contacts` | Adds a new trusted contact |
| `DELETE`| `/api/contacts/{id}` | Removes a contact |
| `POST` | `/api/notify-contact` | Dispatches emergency alert (with coordinates & payload) |
| `GET` | `/api/safe-places` | Returns nearby 24/7 safe havens & police stations |
| `GET` | `/api/history` | Fetches previous risk assessments (supports `?risk_level=`) |
| `GET` | `/api/history/{id}` | Fetches individual assessment record |
| `POST` | `/api/auth/login` | User login (returns JWT token) |
| `POST` | `/api/auth/register` | User registration |

---

## 🔒 Safety First Principles

GuardianAI strictly enforces ethical personal safety design:
1. **Never Confront:** The AI will never recommend confronting, chasing, or challenging suspected aggressors.
2. **De-Escalate & Disengage:** Recommends moving quickly to well-lit, populated public commercial hubs.
3. **Escalate to Authorities:** Prioritizes calling local emergency dispatch (911 / 112) when physical threats or weapons are detected.
4. **Privacy:** User situations and telemetry are stored securely and never exposed to third-party public logs.

---

## 🏆 Hackathon Demo Walkthrough

1. Open `http://127.0.0.1:5173/`.
2. Click **Scenario 4: Critical Risk** ("I am being threatened and I feel that I may be in immediate danger.").
3. Observe the **Red Pulsing Alert Banner**, circular score gauge (88–95/100), detected threat indicators, and actionable steps.
4. Click **Notify Trusted Contact** → Review recipient list and dispatch payload → Click **Send Emergency Dispatch**.
5. Switch to **Safe Havens** tab to view nearest 24/7 police and trauma stations with direct Google Maps routes.
6. Switch to **History** tab to filter and inspect the saved assessment record.
7. Click the top-right **Settings (Gear)** icon to inspect live backend health and database status.
