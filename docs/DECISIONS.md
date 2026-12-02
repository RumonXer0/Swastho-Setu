# Architecture & Design Decisions (Round 1)

This log documents implementation choices made where the Round 1 specification left room for interpretation.

1. **Client-Side Routing & SPA Fallback (`BrowserRouter` + `vercel.json`)**
   - Chose `BrowserRouter` for clean paths (`/patient/doctors`, `/doctor/consult/:id`, `/clinic/inventory`) paired with `vercel.json` rewrites to `/index.html` for static hosting.

2. **Isolated Seed State & Storage Keys (`swastho_setu_workspace_v1`)**
   - Separated workspace state (`swastho_setu_workspace_v1`), mock session (`swastho_setu_session_v1`), language (`swastho_setu_lang_v1`), and accessibility preferences (`swastho_setu_prefs_v1`). Versioned the workspace key so future schema updates cleanly fall back to seed data.

3. **Prescription-to-Cart Smart Matching**
   - When a patient clicks **Order these medicines** on a prescription (`PatientRecordsPage`), `prefillCartFromPrescription()` scans pharmacy stock across clinics and selects the single pharmacy that holds the highest number of prescribed medicines currently in stock (`qty > 0`), respecting single-pharmacy cart constraints. If no exact match exists in stock, the user is routed to the medicine search page.

4. **Inline Stock Editing & Negative-Stock Prevention**
   - Clinic inventory updates (`updateStockItem`) clamp quantity to `>= 0` and price to `>= 1`. Placing a medicine order validates available stock before deducting, and cancelling an order (`placed`, `accepted`, or `packed`) restores exact deducted quantities back to `state.stock`.

5. **Custom SVG Illustrations Over Stock Photos**
   - To avoid identifiable photos of real people and fragile external image URLs, the Landing Page uses a custom inline SVG connected-care architecture diagram and Lucide icons.

6. **Strict Static-Only Enforcement**
   - Removed unused template dependencies (`express`, `@google/genai`, `dotenv`, `motion`, `@types/express`, `tsx`) and `.env.example` so zero server, database, AI SDK, or API-key code exists anywhere in the Round 1 repository.
