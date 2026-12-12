# Bench — Clinical Rx

Shareable mobile-friendly PWA clinical bench reference for community pharmacists.

## Modules Included
- **PI & NDC:** Live openFDA SPL Package Insert lookup, automated excipient scanner (xylitol, PG, benzyl alcohol, ethanol, lactose, dyes), local pinning, and one-tap DailyMed official PDF links.
- **Medicaid (5 States, ~12,500 PDL Entries):** Built-in state picker for **NY (NYRx + PDSP + DUR & POS Rejects)**, **IL (HFS)**, **OH (ODM / Gainwell SPBM + 86-item PDSL)**, **PA (DHS Statewide PDL + 8-MCO directory)**, and **CO (Health First Colorado / MedImpact + BNR/Brand Favored)**.
- **Opioid MME:** Multi-drug daily MME calculator (CDC 2022 MMWR conversion factors).
- **Renal & Peds:** Cockcroft-Gault CrCl auto-flagger (14 drugs) + pediatric weight-based dosing & volume calculator with hard adult max caps.
- **Conversions & TE:** Oral steroids, loop diuretics, ACC/AHA statins, GINA 2025/2026 ICS tiers, insulin, interchangeable biosimilars, and Orange Book TE/NTI traps.
- **Vet Rx:** Mandatory species/weight/breed safety gate, MDR1 breed screen, U-40 vs. U-100 syringe matcher, 34-drug retail vet formulary, and vet dispensing / AMDUCA rules.
- **Vaccines (CDC 2026):** Interactive adult screener + Adult & Child immunization tables (amended Apr 27, 2026 + 2026–2027 interim influenza guidance).
- **Travel Rx (CDC):** 26 curated destinations + live CDC Travelers' Health deep-link for any country worldwide, malaria prophylaxis, and travel vaccine lead times.

## Deploy to Netlify via GitHub
1. Push this directory to a new GitHub repository (e.g., `bench-ny-rx`).
2. In Netlify: **Add new site → Import an existing project → GitHub → select `bench-ny-rx`**.
3. Leave Build command blank, set Publish directory to `.`, and deploy.
