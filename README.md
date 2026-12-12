# Bench — NY Clinical Rx

Shareable mobile-friendly PWA clinical bench reference for New York community pharmacists.

## Modules Included
- **PI & NDC:** Live openFDA SPL Package Insert lookup, automated excipient scanner (xylitol, PG, benzyl alcohol, ethanol, lactose, dyes), local pinning, and one-tap DailyMed official PDF links.
- **NYRx / Medicaid:** Full NYRx Preferred Drug Quick List (496 entries, rev. 11/19/2026) with BLTG (DAW 9) filter + PDSP Preferred Diabetic Supply List (51 items, eff. 10/01/2026, rev. 10/22/2026).
- **Opioid MME:** Multi-drug daily MME calculator (CDC 2022 MMWR conversion factors).
- **Renal & Peds:** Cockcroft-Gault CrCl auto-flagger (14 drugs) + pediatric weight-based dosing & volume calculator with hard adult max caps.
- **Conversions & TE:** Oral steroids, loop diuretics, ACC/AHA statins, GINA 2025/2026 ICS tiers, insulin, NY Educ. Law § 6816-a interchangeable biosimilars, and Orange Book TE/NTI traps.
- **NY Vet Rx:** Mandatory species/weight/breed safety gate, MDR1 breed screen, U-40 vs. U-100 syringe matcher, 34-drug retail vet formulary, and NY vet / I-STOP / AMDUCA rules.
- **Vaccines (CDC 2026):** Interactive adult screener + Adult & Child immunization tables (amended Apr 27, 2026 + 2026–2027 interim influenza guidance).
- **Travel Rx (CDC):** 26 curated destinations + live CDC Travelers' Health deep-link for any country worldwide, malaria prophylaxis, and travel vaccine lead times.

## Deploy to Netlify via GitHub
1. Push this directory to a new GitHub repository (e.g., `bench-ny-rx`).
2. In Netlify: **Add new site → Import an existing project → GitHub → select `bench-ny-rx`**.
3. Leave Build command blank, set Publish directory to `.`, and deploy.
