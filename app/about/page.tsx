import { PageHead } from "@/components/ui";

const BUILT: [string, string][] = [
  ["Shared longitudinal record", "One patient identity holding BP, glucose, HbA1c, medicines, doses, appointments, consent, notes and alerts."],
  ["Diabetes Care module", "Glucose logging in mg/dL or mmol/L with context, ADA/TIR-consensus bands, hypo rules, 14-day in-range %, GMI estimate, HbA1c history."],
  ["Heart & Hypertension module", "BP validation and ISH 2020 classification, urgent ≥180/110 rule, 7-day mean vs previous week, target line, gap shading."],
  ["Deterministic rules engine", "Missed readings, doses and appointments; urgent readings; sustained above-target BP. Unit-tested. No AI in the safety path."],
  ["Consent & routing", "Patient-controlled sharing with doctor and caregiver (alerts vs readings); every change and view-relevant action audited."],
  ["Three portals", "Patient, caregiver and doctor views of the same record, with a doctor worklist sorted by open alerts."],
  ["AI agent", "Orchestrator with tools over the record (BP, glucose, adherence, alerts, approved knowledge). Claude when an API key is configured; an offline rule-based agent otherwise. English, Urdu, Roman Urdu. Refuses dose changes, defers emergencies to fixed rules."],
  ["Clinician summary & report", "AI pre-visit summary and a printable report for the clinic."],
];

const PROPOSED: [string, string][] = [
  ["EvoCheck device sync", "CGM and BP monitor integration requires manufacturer-approved API/SDK or export access. Today: manual entry, with a 'device-import' source type ready."],
  ["Production backend", "Postgres with row-level security, encryption at rest, real authentication. The MVP stores simulated data in the browser."],
  ["WhatsApp / SMS reminders", "Requires business-API approval; the rules engine already produces the events to send."],
  ["Clinical validation", "Knowledge base and thresholds to be reviewed by clinicians; supervised, ethics-approved pilot."],
  ["Regulatory pathway", "DRAP assessment of software-as-medical-device status; Pakistan personal-data protection requirements."],
];

const SOURCES: [string, string][] = [
  ["ISH 2020", "Unger T, et al. 2020 ISH Global Hypertension Practice Guidelines. Hypertension 2020;75:1334–1357. BP categories and target."],
  ["ADA 2025", "American Diabetes Association. Standards of Care in Diabetes 2025, Section 6: Glycemic Goals. Diabetes Care 2025;48(Suppl 1). Hypoglycaemia levels, HbA1c target."],
  ["TIR consensus", "Battelino T, et al. International Consensus on Time in Range. Diabetes Care 2019;42(8):1593–1603. 70–180 mg/dL, >70% in range, <4% below."],
  ["GMI", "Bergenstal RM, et al. Glucose Management Indicator. Diabetes Care 2018;41(11):2275–2280. GMI = 3.31 + 0.02392 × mean mg/dL."],
  ["Burden", "IDF Diabetes Atlas, 11th ed., 2025 (Pakistan 31.4%, 34.5 million adults); WHO hypertension country profile, Pakistan, 2025 (~42%, ~12% controlled)."],
  ["Self-monitoring", "Tucker KL, et al. Self-monitoring of blood pressure in hypertension. PLoS Med 2017;14(9):e1002389."],
];

export default function About() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHead kicker="Honest scope" title="What's built, what's proposed" sub="DiVascura evolves the DiBot (diabetes) and Heartline (hypertension) idea into one connected platform. This MVP proves the core loop with simulated data." />
      <section className="card p-6">
        <div className="kicker mb-3">Working in this MVP</div>
        <dl className="divide-y divide-line">{BUILT.map(([k, v]) => <div key={k} className="grid gap-1 py-3 sm:grid-cols-[230px_1fr]"><dt className="font-bold">{k}</dt><dd className="text-ink/80">{v}</dd></div>)}</dl>
      </section>
      <section className="card mt-6 p-6">
        <div className="kicker mb-3">Proposed / requires validation</div>
        <dl className="divide-y divide-line">{PROPOSED.map(([k, v]) => <div key={k} className="grid gap-1 py-3 sm:grid-cols-[230px_1fr]"><dt className="font-bold">{k}</dt><dd className="text-ink/80">{v}</dd></div>)}</dl>
      </section>
      <section className="card mt-6 p-6">
        <div className="kicker mb-3">Sources (as cited in the pitch deck)</div>
        <dl className="divide-y divide-line">{SOURCES.map(([k, v]) => <div key={k} className="grid gap-1 py-3 sm:grid-cols-[230px_1fr]"><dt className="font-bold">{k}</dt><dd className="text-ink/80">{v}</dd></div>)}</dl>
        <p className="mt-3 text-sm text-stone">Full list: <a className="underline" href="https://github.com/ua6546830-ai/divascura/blob/main/docs/SOURCES.md">docs/SOURCES.md</a>. Thresholds are pending clinician review.</p>
      </section>
      <p className="mt-6 text-sm text-stone">No patient outcomes, interviews, partnerships or device API access are claimed. Product and institution names are used descriptively; no endorsement is implied. Source code: <a className="underline" href="https://github.com/ua6546830-ai/divascura">github.com/ua6546830-ai/divascura</a>. Live: <a className="underline" href="https://divascura.vercel.app">divascura.vercel.app</a>.</p>
    </div>
  );
}
