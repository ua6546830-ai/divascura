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
      <p className="mt-6 text-sm text-stone">No patient outcomes, interviews, partnerships or device API access are claimed. Product and institution names are used descriptively; no endorsement is implied. Source code: <a className="underline" href="https://github.com/ua6546830-ai/divascura">github.com/ua6546830-ai/divascura</a>.</p>
    </div>
  );
}
