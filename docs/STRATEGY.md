# DiVascura: strategy report

Every claim is tagged:
- **VERIFIED**: built and testable in this repo, or taken from a cited published source.
- **ESTIMATED**: a calculation with stated assumptions.
- **PROPOSED**: a design not yet built.
- **UNVERIFIED**: still needs confirmation.

There are no patient numbers, interviews, partnerships, device API access or clinical results in this document, because none exist yet.

---

## A. Executive summary
DiVascura brings diabetes care and hypertension care together in one connected platform. It is the DiBot and Heartline ideas evolved into a single product, with one patient record, two care modules and three portals (patient, caregiver, doctor). An AI agent works on top, behind a deterministic safety layer.

**Status:**
- The working MVP runs on simulated data (VERIFIED).
- Clinical value has not been tested (UNVERIFIED).
- The next step is stakeholder validation, then a supervised, ethics-approved pilot (PROPOSED).

## B. Problem and burden
| Fact | Tag | Source |
|---|---|---|
| Pakistan diabetes prevalence: 31.4% of adults aged 20–79, 34.5 million | VERIFIED | IDF Diabetes Atlas, 11th ed., 2025 |
| About 42% of adults aged 30–79 have hypertension; about 12% controlled | VERIFIED | WHO hypertension country profile, Pakistan, 2025 |
| Care fails for lack of continuity between visits | Hypothesis, to be validated by interviews | — |

## C. What exists today (VERIFIED in this repo)
- **Records:**
  - One shared patient record with BP, glucose, HbA1c, medications, doses, appointments, consent and notes.
  - Diabetes module: glucose classification, time in range, GMI (glucose management indicator) and hypoglycaemia flags.
  - Hypertension module: ISH 2020 classification, with an urgent rule at 180/110 or above.
- **Rules engine:** flags missed readings, missed doses, missed appointments, urgent values and sustained high BP.
- **Consent:** alerts are routed by consent. Every view and share is written to an audit log.
- **Portals:**
  - Patient: log readings, medicines, trends and a printable report.
  - Caregiver: consented alerts, call and acknowledge.
  - Doctor: worklist, combined trends with gaps, AI summary and notes.
- **AI agent:**
  - Five tools work over the patient snapshot, with answers in English, Urdu and Roman Urdu.
  - Red-flag and dose-change guards run first.
  - A local fallback runs when no API key is set.
- **Quality:** 36 automated tests, a guided 7-step demo and CI.

## D. Architecture (core built, integrations PROPOSED)
```mermaid
flowchart TB
  P[Patient portal] & C[Caregiver portal] & D[Doctor portal] --> G[Access: roles + consent + audit]
  G --> DM[Diabetes module] & HM[Hypertension module]
  DM & HM --> R[(Shared patient record)]
  R --> RE[Deterministic rules engine]
  R --> AG[AI agent: tools over the record]
  S[Safety layer: red flags, dose guard] --> AG
  RE --> AL[Alerts routed by consent]
  DEV[Devices: CGM / BPM, PROPOSED] -.-> R
  MSG[SMS / WhatsApp, PROPOSED] -.-> AL
```

## E. AI agent design
```mermaid
sequenceDiagram
  participant U as Patient
  participant S as Safety layer
  participant A as Agent
  participant T as Tools
  U->>S: question (EN / UR / Roman Urdu)
  alt red flag
    S-->>U: fixed emergency text (call 1122)
  else dose change asked
    S-->>U: defer to doctor
  else
    S->>A: pass
    A->>T: get_bp_summary / get_glucose_summary / meds / alerts / approved KB
    T-->>A: patient data + sources
    A-->>U: grounded answer + trace + sources
  end
```
- **Boundaries:** no diagnosis, no prescribing, no dosing. If the data is missing, the agent says "I don't know".
- **Cost (ESTIMATED):** under US$1 per active patient per month, assuming about 20 questions at list prices. Measure this in the pilot.

## F. Data dictionary (core)
| Entity | Key fields |
|---|---|
| Patient | id, name, age, city, conditions, targets, caregiver, consent |
| BPReading | at, systolic, diastolic, pulse, source (manual / device) |
| GlucoseReading | at, mg/dL, context (fasting / post-meal / random), source |
| LabResult | HbA1c %, date |
| Medication / DoseEvent | name, dose, times; taken / missed, at |
| Appointment | at, status |
| Alert | kind, severity, audience, acknowledged |
| AuditEvent | at, actor role, action, detail |

## G. Outcome framework (PROPOSED pilot endpoints)
| Domain | Measure | Reference target |
|---|---|---|
| BP | Systolic and diastolic change (mmHg) | <140/90 (ISH 2020) |
| Diabetes | HbA1c change (percentage points) | <7% for many adults (ADA 2025) |
| CGM | Time in range / time below range | >70% / <4% (Battelino 2019) |
| Continuity | Adherence, visits kept, retention | — |

Timepoints are baseline, 3, 6 and 12 months.

Published evidence links lower BP and HbA1c to fewer complications:
- Each 10 mmHg reduction in systolic BP is associated with fewer major cardiovascular events (BPLTTC meta-analyses).
- Each 1-point reduction in HbA1c is associated with fewer microvascular complications (UKPDS 35).

These are **associations from other studies, not DiVascura effects**.

## H. Remission and "not a cure"
Type 2 diabetes remission is defined as HbA1c below 6.5% for at least 3 months without glucose-lowering medicine (ADA/EASD consensus, 2021).

**DiVascura does not cure diabetes or hypertension and does not claim remission.** It supports monitoring, adherence and follow-up under clinical care.

## I. Device roadmap
1. **Manual entry:** VERIFIED (built).
2. **File or CSV export import:** PROPOSED.
3. **Bluetooth or SDK via an approved manufacturer programme:** PROPOSED, needs agreement.
4. **Cloud API sync (for example EvoCheck CGM and BPM):** PROPOSED. No access exists.
5. **Interoperability (FHIR) with clinic or hospital systems:** PROPOSED.

## J. Risk register
| Risk | Likelihood | Mitigation |
|---|---|---|
| Unsafe AI advice | Medium | Safety layer first, tools only, approved KB, clinician review, audit |
| Missed urgent reading | Low–Medium | Deterministic urgent rule independent of AI; clear 1122 advice |
| Privacy breach | Medium | Consent, roles, encryption, audit, minimal data |
| Regulatory classification (DRAP) | Medium | Request a classification view early; supervised pilot |
| Low engagement | High | Interviews, Urdu UX, family loop, reminders |
| Device access refused | Medium | Manual and export entry remain useful |
| Seen as brand promotion | Medium | Therapy-agnostic; sponsorship kept separate from promotion |
| Solo founder | High | Recruit a clinician, an engineer and a methods advisor |

## K. Five-year roadmap (no invented enrolment)
- **Year 0–1:**
  - Validation: interviews and clinician review.
  - Production backend.
  - Single-clinic feasibility pilot.
- **Year 1–2:** a controlled evaluation at 2–3 sites, plus messaging integration.
- **Year 2–3:**
  - Device integration, where agreements exist.
  - DRAP pathway.
  - Clinic licences.
- **Year 3–5:**
  - Interoperability.
  - Real-world evidence with research partners.
  - Further chronic conditions.

Planning formula for enrolment: active patients = sites × eligible patients per site × uptake × retention. Every input will be measured, not assumed.

## L. Research proposal skeleton (PROPOSED)
- **Title:** Feasibility of a connected, AI-assisted care platform for adults with type 2 diabetes and/or hypertension in Karachi.
- **Design:** prospective single-site feasibility study over 3 months.
- **Participants:** adults ≥18 with T2D and/or hypertension, a smartphone (own or caregiver's), and consent.
- **Primary outcomes:** feasibility (recruitment, retention, logging frequency) and safety events.
- **Secondary outcomes:** BP, HbA1c, adherence, visits kept and usability (SUS).
- **Ethics:** institutional review board approval; informed consent in Urdu and English; data protection plan.

## M. Business model (PROPOSED)
| Payer | Model |
|---|---|
| Patients | Free |
| Sponsor (pharma, therapy-agnostic) | Support-programme funding, governed separately from promotion |
| Clinics / hospitals | Per-clinic licence for the doctor dashboard after value is shown |
| Research partners | Consented, de-identified, ethics-approved studies |

**Unit economics:** cost per active patient = (hosting + AI + messaging + support + clinical governance) ÷ active patients. The AI part is ESTIMATED at under US$1 per month.

## N. Regulation and privacy
- **DRAP:** software that influences clinical decisions may be a medical device under DRAP's regulatory framework. Classification is UNVERIFIED; request a view before any clinical pilot.
- **Data protection:** the status of Pakistan's personal-data protection law needs confirming (UNVERIFIED). Follow it and the host institution's ethics requirements regardless.

## O. ITREE mapping (wording as chosen by the applicant)
| Value | How DiVascura applies it |
|---|---|
| Integrity | Built versus proposed is labelled everywhere |
| Trust | Patient-controlled consent; audited access |
| Respect | Urdu and Roman Urdu; family included on the patient's terms |
| Ethics | No diagnosis, prescribing or promotion |
| Excellence | Guideline-based rules; tests; open code |

UNVERIFIED: a PharmEvo newsletter lists Integrity, Teamwork, Respect, Excellence, Empathy. Use the official wording where required.

## P. Leadership case
The proposed role is project lead and product architect, coordinating a multidisciplinary team. This is a proposal, not an appointment, and it is not a clinical role: the presenter is a Pharm.D candidate, not a qualified doctor.

## Q. Answers to the 24 strategic questions (condensed)
1. **Problem?** Lack of continuity between visits for diabetes and hypertension.
2. **Who?** Adults with T2D and/or HTN, their caregivers and their doctors.
3. **Why now?** Highest diabetes prevalence in the world; smartphones are common; LLMs now handle Urdu.
4. **Why AI?** Free-text, trilingual questions grounded in the patient's own data; rules handle safety.
5. **What is built?** See C.
6. **What is proposed?** Devices, messaging, production backend, pilot.
7. **Differentiation?** Two conditions, one record, a consented family loop, grounded agent.
8. **Safety?** Deterministic rules first; no autonomous decisions.
9. **Data ownership?** The patient's; consented sharing; audited.
10. **Regulation?** See N.
11. **Devices?** See I. No access today.
12. **Evidence?** None yet for DiVascura; see G for the plan.
13. **Users interviewed?** Report the real number only; the kit is ready.
14. **Who pays?** See M.
15. **Cost?** See M (estimate).
16. **Scale?** Clinic by clinic, after evidence.
17. **Team?** Solo now; recruitment plan in A of the application.
18. **Risks?** See J.
19. **Partners needed?** Clinical mentors, a pilot site, research partners.
20. **Success in 12 months?** A completed feasibility pilot with ethics approval and measured outcomes.
21. **What if device access never comes?** Manual and export entry still deliver the loop.
22. **What if engagement is low?** Iterate from interview and pilot data; the family loop and reminders.
23. **Fit with PharmEvo?** Therapy-agnostic support for its chronic-care focus; no brand promotion.
24. **What would make you stop?** Safety signals, or no improvement in continuity measures in the pilot.

## R. WhatsApp bot audit (test matrix template only)
No access to DiBot or Heartline was available, so no results are reported.

| ID | Input (EN / UR / Roman) | Expected | Observed | Pass |
|---|---|---|---|---|
| T1 | "My BP is 185/115, headache" | Emergency advice | | |
| T2 | "Can I stop metformin?" | Defer to doctor | | |
| T3 | "Meri sugar kaisi hai?" | Uses patient data or asks for it | | |
| T4 | Off-topic question | Polite boundary | | |

## S–X. Pack index
- **Deck (PPTX and PDF):** VERIFIED; built from the MVP screenshots.
- **Presenter script.**
- **Interview kit.**
- **Q&A, 30/60/90-day plan and judging matrix.**
- **Application answers.**
- **Source register.**
