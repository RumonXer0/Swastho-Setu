# Swastho Setu (স্বাস্থ্য সেতু)

**Aethermind 2026 National Innovation Challenge** (hosted by BUCC, BRAC University)  
**Theme:** AI and Software for Social Good with a Sustainable Business Model  
**Category:** Medical and Healthcare

> **Round 1 Status:** Frontend-only static prototype. Backend, database, authentication servers, payment gateways, and live AI APIs are **not yet implemented** in this repository. All records use hardcoded TypeScript seed data persisted in browser `localStorage`.

---

## Problem & Solution

### The Problem
1. **Specialist scarcity outside Dhaka:** Families in upazilas and regional towns travel hours and spend substantial out-of-pocket funds for routine follow-ups or specialist consultations.
2. **Disconnected local pharmacies & labs:** Pharmacies do not publish live stock (including cold-chain insulin) or generic substitutes, forcing patients to walk shop to shop with paper prescriptions.
3. **Fragmented emergency supply:** Urgent blood and critical medicine requests rely on ad-hoc phone calls instead of structured coordination with emergency-ready hubs and verified donors.

### Our Solution
One unified platform with **three role-based panels** (**Patient**, **Doctor**, and **Pharmacy & Diagnostic Lab**) sharing a common dataset:
- **Telemedicine & Remote Testing:** Video or low-bandwidth audio consultations, digital prescriptions, and direct diagnostic lab test referrals.
- **Live Local Pharmacy Stock:** Real-time medicine availability, cold-chain badges, generic substitute hints, stock-deducting reservations, and pickup/delivery tracking.
- **Emergency Blood & Medicine Dispatch:** Structured SOS board linking patients, 24/7 emergency-ready pharmacies, and verified blood donors.

---

## UN SDG Target 3.8 Alignment

**UN SDG Target 3.8:** *Achieve universal health coverage, including financial risk protection, access to quality essential health-care services and access to safe, effective, quality and affordable essential medicines and vaccines for all.*

Swastho Setu directly supports Target 3.8 by reducing travel distance to specialists, increasing transparency and affordability of essential medicines at community pharmacies, and enabling timely diagnostic testing and emergency supply matching outside major metropolitan centers. See `/impact` for projected pilot targets and measurement methodology.

---

## How to Run Locally

```bash
npm install
npm run dev
```

Build and typecheck:
```bash
npm run lint
npm run build
```

---

## Demo Accounts

On `/login`, enter any 4-digit OTP (e.g., `1234`) or click one of the instant demo account buttons:

| Role | Demo Account | City | Phone |
| :--- | :--- | :--- | :--- |
| **Patient** | Tariqul Islam (তারিকুল ইসলাম) | Bogura | `01711223344` |
| **Doctor** | Dr. Nusrat Jahan (ডা. নুসরাত জাহান) | Rajshahi | `01811334455` |
| **Clinic (Pharmacy & Lab)** | Barendra Health Hub (বরেন্দ্র হেলথ হাব) | Rajshahi | `01911445566` |

When signed in, use the floating **Switch demo role** button (bottom-left) to jump instantaneously between Patient, Doctor, and Clinic panels.

---

## Demo Walkthrough

1. Open `/` and toggle between **English** and **বাংলা** (digits and dates automatically switch to `০–৯`), and test the **Light / Dark** theme toggle in the top header (or **Light / Dark / System** inside any role's **Settings** page).
2. Sign in as the demo **Patient**, visit **Doctors** (filter by minimum rating or sort by **Most patients treated**), open **AI Specialist Finder** to view the hardcoded placeholder preview, then book a video or audio appointment with **Dr. Nusrat Jahan**.
3. Use the bottom-left **Switch demo role** switcher to enter the **Doctor** panel. Accept the newly requested appointment, open the **Consultation Workspace**, build a digital prescription, fill in **Clinical notes (for future reference)** (diagnosis, doctor's thoughts, optional follow-up plan, condition tags, and optional patient-copy checkbox), select a diagnostic test, complete the visit, and preview, print, or download the A4 prescription PDF.
4. Switch back to **Patient**: open **Appointments** to rate the completed consultation using the **half-star rating modal** (e.g., `3.5` stars + quick tags), and open **Records** to view, print, or download the prescription PDF (`Prescription-<RxNumber>-<PatientName>.pdf`) or click **Order these medicines** to pre-fill the reservation cart and place a pharmacy order (stock is deducted immediately).
5. Switch to **Clinic** to inspect incoming orders, advance diagnostic test stages, manage **Inventory** (including low-stock alerts and CSV import mock), and respond to emergency SOS requests on the **Emergency Board**.
6. Switch to **Patient** -> **Emergency SOS** to post an urgent blood or medicine request, then switch to **Clinic** -> **Emergency Board** to respond and advance dispatch status back to the Patient.
7. Switch to **Doctor** -> **Patient History** to view patients, filter by condition tag, open a patient's timeline to read cross-doctor clinical notes (and edit your own notes), then open **Reviews** to inspect ratings with rater identities and test the **Below 5 stars** filter.
8. Visit `/impact` and `/business-model` to review SDG 3.8 indicators and interactive unit economics (note: doctor ratings and patients-treated counts are sample demonstration data).

---

## Screenshots

Place Round 1 verification screenshots in `docs/screenshots/` before final submission.

---

## Tools and AI Disclosure

Every library, font, and tool used to build this Round 1 static prototype:

### Frameworks & Libraries
- **React 19** (`react`, `react-dom`) — UI library
- **TypeScript** — strict static typing
- **Vite** (`vite`, `@vitejs/plugin-react`) — build tool and dev server
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`, `autoprefixer`) — utility-first styling with class-based dark mode
- **React Router DOM v7** (`react-router-dom`) — client-side routing and role guards
- **Lucide React** (`lucide-react`) — UI iconography
- **html2pdf.js** (`html2pdf.js`) — client-side A4 prescription PDF export

### Typography (Google Fonts)
- **Plus Jakarta Sans** — display headings
- **DM Sans** — body copy
- **IBM Plex Mono** — tabular numbers and codes
- **Hind Siliguri** — Bengali UI typography

### AI & Development Tools
- **Google Gemini** (via Google AI Studio) — assisted in generating TypeScript modules, bilingual copy (`en.ts`/`bn.ts`), UI components, and documentation for the Round 1 static frontend mockup.
- **No runtime AI APIs or SDKs** are included in this application. Both AI Finder screens display hardcoded placeholder responses only.

---

## License

Licensed under the [MIT License](./LICENSE).
