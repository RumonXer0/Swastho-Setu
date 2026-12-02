# Swastho Setu — System Architecture

> **Status Notice:** Only the **Static Frontend Mockup (Client Layer)** is implemented in this Round 1 repository. All backend APIs, databases, AI engines, notifications, WebRTC media, and payment gateways marked **Planned (build phase)** are intentionally absent prior to December 11, 2026.

---

## Architecture Overview

```
+-------------------------------------------------------------------+
|  Client Layer — IMPLEMENTED (Round 1 Static Frontend)             |
|  React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router    |
|  - Patient Panel (/patient/*)                                     |
|  - Doctor Panel (/doctor/*)                                       |
|  - Clinic / Pharmacy / Lab Panel (/clinic/*)                      |
|  - Public Pages (/, /impact, /business-model, /login, /signup)    |
|  - AppStore (useReducer + Context + localStorage)                 |
|  - Bilingual i18n (EN / BN + Bengali digits)                      |
|  - AI Placeholder Entry Point (shared/ai/placeholder.ts)          |
+-------------------------------------------------------------------+
                                  |
         (Planned REST / WebSocket API Boundary — Build Phase)
                                  v
+-------------------------------------------------------------------+
|  Backend & Data Layer — Planned (build phase)                     |
|  - API Gateway & RBAC Auth Service (OTP via local SMS gateway)    |
|  - PostgreSQL / Relational Clinical & Inventory Database          |
|  - Real-time Inventory Sync & Expiry Alert Worker                 |
|  - WebRTC Consultation Signaling & Low-Bandwidth Audio Relay      |
|  - Notification Service (SMS + Web Push)                          |
|  - Payment Integration (bKash / Nagad / SSLCommerz)               |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|  AI & Analytics Services — Planned (build phase)                  |
|  - AI Specialist Finder: Bangla symptom triage using curated      |
|    clinical routing rules + retrieval over verified guidelines    |
|    (returns suggested specialty & urgency; never a diagnosis)     |
|  - AI Medicine Finder: Bangla/English prescription OCR +          |
|    generic matching + nearest in-stock pharmacy ranking           |
|  - Demand & Stock-Out Prediction for partner pharmacies           |
|  - Geospatial Donor & Rider Matching (blood group + distance)     |
+-------------------------------------------------------------------+
```

---

## Module Breakdown

### Implemented (Round 1)
- **`src/shared/store/AppStore.tsx`:** Single-source-of-truth client reducer persisted to `localStorage` (`swastho_setu_workspace_v1`), enabling live cross-panel state propagation between Patient, Doctor, and Clinic views.
- **`src/shared/i18n/`:** Bilingual dictionary (`en.ts`, `bn.ts`) with English fallback and Bengali numeral conversion (`০–৯`).
- **`src/shared/ai/placeholder.ts`:** Isolated stub returning a static message so Phase-2 AI integration only requires replacing this function.

### Planned (build phase — after December 11, 2026)
- **Authentication & Verification:** Server-side OTP login, BMDC verification for doctors, and DGDA license verification for pharmacies.
- **Persistent Database:** Server-authoritative transactions for medicine stock deductions, prescription immutability, and lab report PDF object storage.
- **Real-Time Calling:** Adaptive bitrate WebRTC supporting 2G/3G audio fallback.
- **AI Triage & OCR:** Controlled retrieval-augmented specialist routing and prescription text extraction.
