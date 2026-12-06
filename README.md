# DiVascura

![DiVascura: one record, two conditions, three portals](marketing/03_github-social-preview_1280x640.png)

**From isolated conversations to connected care.** A concept MVP for HealthaCon 2026 (AI in Healthcare track). It evolves the idea behind two WhatsApp health bots, DiBot (diabetes) and Heartline (hypertension), into one connected platform:

- **1 shared longitudinal record**: BP, glucose, HbA1c, medicines, doses, appointments, consent, notes, alerts and an audit trail.
- **2 care modules**: Diabetes Care and Heart & Hypertension Care, both working.
- **3 portals**: patient, caregiver and doctor, each a view of the same record, filtered by the patient's consent.
- **An AI agent**: an orchestrator that calls tools over the patient's own record and an approved knowledge base, then answers in English, Urdu or Roman Urdu. Safety rules always run before it.

> ⚠️ Concept MVP with **simulated data only**. It is not a medical device and not for clinical use. No patient outcomes, interviews, partnerships, endorsements or device API access are claimed.

**Live demo:** https://divascura.vercel.app · **Try the guided demo:** https://divascura.vercel.app/demo (about 60 seconds).

## What's working

| Area | Implementation |
|---|---|
| BP rules | Validation, ISH 2020 classification, an urgent rule for readings ≥180/110 that shows emergency guidance (no AI involved), and the 7-day mean compared with the previous week. See `lib/clinical/bp.ts`. |
| Glucose rules | Readings in mg/dL or mmol/L, bands from the ADA and TIR consensus, hypoglycaemia levels 1 and 2, in-range %, and a GMI estimate. See `lib/clinical/glucose.ts`. |
| Rules engine | Flags missed readings, missed doses and missed appointments, urgent readings, and BP sustained above target. Deterministic and de-duplicated. See `lib/rules.ts`. |
| Consent | The patient controls sharing with the doctor, caregiver alerts and caregiver access to readings. Every alert is routed by consent. See `lib/consent.ts`. |
| AI agent | Uses `claude-opus-5-5` with tools: `get_bp_summary`, `get_glucose_summary`, `get_medications_and_adherence`, `get_alerts_and_appointments` and `search_approved_knowledge`. A server-side fallback handles refusals. Without an API key, an offline rule-based agent with the same orchestration shape answers instead. See `lib/agent/*` and `app/api/agent/route.ts`. |
| Clinical boundaries | Red-flag detection in English, Roman Urdu and Urdu returns fixed emergency text. Requests to change a dose are deferred to the doctor. The agent never diagnoses or prescribes. |
| Doctor tools | Worklist sorted by open alerts, combined trend charts with gap shading, adherence per medicine, AI pre-visit summary, notes, audit trail and a printable report. |
| Tests | 36 unit tests covering classification, routing, consent, safety and the agent. Run them with `npm test`. |

## Proposed (not built)

- EvoCheck CGM and BP-monitor sync. This needs manufacturer-approved API, SDK or export access.
- Production backend: Postgres with row-level security, real authentication and encryption.
- WhatsApp and SMS delivery.
- Clinician review of the knowledge base.
- DRAP software-as-medical-device assessment.
- A supervised, ethics-approved pilot.

## Sources and pitch

- [docs/SOURCES.md](docs/SOURCES.md): every reference, numbered exactly as cited in the pitch deck, with where each one is used in the code.
- [docs/STRATEGY.md](docs/STRATEGY.md): strategy report that separates what is built from what is proposed.
- [marketing/](marketing/): banners, LinkedIn post, Instagram carousel, story, poster and ready-to-post captions ([CAPTIONS.md](marketing/CAPTIONS.md)).
- [docs/pitch/](docs/pitch/): HealthaCon 2026 pitch deck (PDF) and source register.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm test
```

Optional: set `ANTHROPIC_API_KEY` to switch on the live Claude agent. Without it, the offline agent is used.

## Deploy

The app deploys on Vercel with zero configuration and needs no environment variables. Import the repository at vercel.com/new. To enable the live agent, add `ANTHROPIC_API_KEY` as an environment variable.

## Architecture

```mermaid
flowchart LR
  P[Patient portal] --> R[(Shared record)]
  C[Caregiver portal] --> R
  D[Doctor portal] --> R
  R --> E[Rules engine<br/>deterministic]
  E -->|consent routing| C & D & P
  P --> S{Safety layer}
  S -->|red flag| X[Fixed emergency text]
  S --> O[AI orchestrator]
  O --> T1[BP tool] & T2[Glucose tool] & T3[Adherence tool] & T4[Alerts tool] & T5[Approved KB]
  T1 & T2 & T3 & T4 --> R
```

---
Built by Uzair Ahmad, Pharm.D candidate at FUUAST. Product and institution names are used descriptively; no affiliation or endorsement is implied. MIT licence.
