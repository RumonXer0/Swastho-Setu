# Architecture & Design Decisions (Round 1)

This log documents implementation choices made where the Round 1 specification left room for interpretation.

1. **Client-Side Routing & SPA Fallback (`BrowserRouter` + `vercel.json`)**
   - Chose `BrowserRouter` for clean paths (`/patient/doctors`, `/doctor/consult/:id`, `/clinic/inventory`) paired with `vercel.json` rewrites to `/index.html` for static hosting.

2. **Isolated Seed State & Storage Keys (`swastho_setu_workspace_v3`)**
   - Separated workspace state (`swastho_setu_workspace_v3`), mock session (`swastho_setu_session_v1`), language (`swastho_setu_lang_v1`), appearance preference (`swastho_setu_theme_v1`), and accessibility preferences (`swastho_setu_prefs_v1`). Versioned the workspace key to `v3` when adding clinical notes on prescriptions, expanded patient history records, and non-anonymous rater visibility so older cached state cleanly resets to the updated seed.

3. **Prescription-to-Cart Smart Matching**
   - When a patient clicks **Order these medicines** on a prescription (`PatientRecordsPage`), `prefillCartFromPrescription()` scans pharmacy stock across clinics and selects the single pharmacy that holds the highest number of prescribed medicines currently in stock (`qty > 0`), respecting single-pharmacy cart constraints. If no exact match exists in stock, the user is routed to the medicine search page.

4. **Inline Stock Editing & Negative-Stock Prevention**
   - Clinic inventory updates (`updateStockItem`) clamp quantity to `>= 0` and price to `>= 1`. Placing a medicine order validates available stock before deducting, and cancelling an order (`placed`, `accepted`, or `packed`) restores exact deducted quantities back to `state.stock`.

5. **Custom SVG Illustrations Over Stock Photos**
   - To avoid identifiable photos of real people and fragile external image URLs, the Landing Page uses a custom inline SVG connected-care architecture diagram and Lucide icons.

6. **Strict Static-Only Enforcement**
   - Removed unused template dependencies (`express`, `@google/genai`, `dotenv`, `motion`, `@types/express`, `tsx`) and `.env.example` so zero server, database, AI SDK, or API-key code exists anywhere in the Round 1 repository.

7. **Optional Dark Mode & Forced-Light Print Sheet**
   - Implemented `ThemeProvider` supporting `light`, `dark`, and `system` via Tailwind v4 `@custom-variant dark` and an inline boot script in `index.html` to prevent flash of unstyled content. The printable prescription sheet (`.rx-print-sheet`) intentionally stays light (`bg-white text-slate-900`) regardless of active theme so printed pages and exported PDFs remain crisp on white paper.

8. **Client-Side A4 Prescription Export & Derived Doctor Metrics**
   - Used dynamically imported `html2pdf.js` alongside native `@media print` styles for offline-ready A4 PDF downloads (`Prescription-<RxNumber>-<PatientName>.pdf`) with no backend service. Doctor ratings (`0.5–5.0` half-star increments) and **Patients treated** counts are computed dynamically via `getDoctorStats()` by combining seeded baselines with live completed appointments and patient ratings.

9. **Clinical Notes Privacy, Cross-Doctor History & Rater Identity**
   - Clinical notes (`diagnosis`, `clinicalNotes`, `followUpPlan`, `conditionTags`) are stored on `Prescription` records with `includeNotesInPatientCopy` defaulting to `false`, keeping private clinical reasoning visible across treating doctors in `/doctor/patients/:patientId` while omitting it from patient PDF/print copies unless opted in. Only the authoring doctor can edit their own notes afterwards (logged with `notesEditedAt`). Ratings have no anonymous mode: public profiles show first name only, while `/doctor/reviews` displays full patient names linked to their history page.
