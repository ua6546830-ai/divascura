// Deterministic rules engine: turns the shared record into alert events.
// Same inputs always give the same outputs; no AI involved.
import { classifyBP } from "./clinical/bp";
import { classifyGlucose } from "./clinical/glucose";
import { routeAlert } from "./consent";
import type { Alert, Patient } from "./types";

const H = 3600_000;

export function fmtTime(ts: number) {
  return new Date(ts).toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" });
}

type Draft = Omit<Alert, "id" | "audience">;

export function evaluatePatient(p: Patient, now: number): Alert[] {
  const drafts: Draft[] = [];

  // 1. Latest readings: urgent and range flags
  const lastBP = [...p.bp].sort((a, b) => b.ts - a.ts)[0];
  if (lastBP) {
    const c = classifyBP(lastBP.systolic, lastBP.diastolic);
    if (c.category === "urgent")
      drafts.push({ key: `urgent-bp:${lastBP.id}`, patientId: p.id, ts: lastBP.ts, kind: "urgent-bp", severity: "urgent",
        title: `Very high BP: ${lastBP.systolic}/${lastBP.diastolic} mmHg`, detail: "Urgent-care guidance shown to patient. Contact them now." });
  }
  const lastG = [...p.glucose].sort((a, b) => b.ts - a.ts)[0];
  if (lastG) {
    const g = classifyGlucose(lastG.mgdl);
    if (g.band === "very-low")
      drafts.push({ key: `severe-hypo:${lastG.id}`, patientId: p.id, ts: lastG.ts, kind: "severe-hypo", severity: "urgent",
        title: `Very low glucose: ${lastG.mgdl} mg/dL`, detail: "Hypo treatment steps shown to patient. Check on them now." });
    else if (g.band === "low")
      drafts.push({ key: `hypo:${lastG.id}`, patientId: p.id, ts: lastG.ts, kind: "hypo", severity: "attention",
        title: `Low glucose: ${lastG.mgdl} mg/dL`, detail: "Patient advised the 15 g / 15 min rule." });
    else if (lastG.mgdl > 300)
      drafts.push({ key: `very-high-glucose:${lastG.id}`, patientId: p.id, ts: lastG.ts, kind: "very-high-glucose", severity: "attention",
        title: `Very high glucose: ${lastG.mgdl} mg/dL`, detail: "Patient advised to re-check and contact doctor if it persists." });
  }

  // 2. Missed monitoring (gap longer than plan + 2h grace)
  if (p.conditions.includes("hypertension") && lastBP && now - lastBP.ts > (p.plan.bpEveryHours + 2) * H)
    drafts.push({ key: `missed-bp:${lastBP.id}`, patientId: p.id, ts: lastBP.ts + (p.plan.bpEveryHours + 2) * H, kind: "missed-bp", severity: "attention",
      title: "Missed BP reading", detail: `No BP logged since ${fmtTime(lastBP.ts)}. Plan: every ${p.plan.bpEveryHours} h.` });
  if (p.conditions.includes("diabetes") && lastG && now - lastG.ts > (p.plan.glucoseEveryHours + 2) * H)
    drafts.push({ key: `missed-glucose:${lastG.id}`, patientId: p.id, ts: lastG.ts + (p.plan.glucoseEveryHours + 2) * H, kind: "missed-glucose", severity: "attention",
      title: "Missed glucose check", detail: `No glucose logged since ${fmtTime(lastG.ts)}. Plan: every ${p.plan.glucoseEveryHours} h.` });

  // 3. Missed doses (2h after scheduled time, not taken)
  for (const d of p.doses) {
    if (d.status !== "taken" && now - d.scheduledTs > 2 * H && now - d.scheduledTs < 48 * H) {
      const med = p.meds.find((m) => m.id === d.medId);
      drafts.push({ key: `missed-dose:${d.id}`, patientId: p.id, ts: d.scheduledTs + 2 * H, kind: "missed-dose", severity: "attention",
        title: `Missed dose: ${med?.name ?? "medicine"}`, detail: `Scheduled ${fmtTime(d.scheduledTs)} and not marked as taken.` });
    }
  }

  // 4. Missed appointments
  for (const a of p.appointments) {
    if (a.status === "scheduled" && now - a.ts > 3 * H)
      drafts.push({ key: `missed-appointment:${a.id}`, patientId: p.id, ts: a.ts + 3 * H, kind: "missed-appointment", severity: "attention",
        title: "Missed appointment", detail: `${a.purpose} with ${a.with} on ${fmtTime(a.ts)} not marked attended.` });
  }

  // 5. Sustained above target: last 3 BP readings all above target -> doctor review only
  const last3 = [...p.bp].sort((a, b) => b.ts - a.ts).slice(0, 3);
  if (last3.length === 3 && last3.every((r) => r.systolic >= p.bpTarget.systolic || r.diastolic >= p.bpTarget.diastolic))
    drafts.push({ key: `sustained-high-bp:${last3[0].id}`, patientId: p.id, ts: last3[0].ts, kind: "sustained-high-bp", severity: "info",
      title: "3 readings in a row above target", detail: `Target <${p.bpTarget.systolic}/${p.bpTarget.diastolic}. Consider review at next contact.` });

  return drafts.map((d) => ({
    ...d,
    id: d.key,
    audience: routeAlert(d.kind, d.severity, p.consent).filter((r) => d.kind !== "sustained-high-bp" || r !== "patient"),
  }));
}

/** Merge new alerts into existing ones without duplicating or losing acknowledgements. */
export function mergeAlerts(existing: Alert[], fresh: Alert[]): Alert[] {
  const byKey = new Map(existing.map((a) => [a.key, a]));
  for (const f of fresh) {
    const old = byKey.get(f.key);
    byKey.set(f.key, old ? { ...f, acknowledged: old.acknowledged } : f);
  }
  return [...byKey.values()].sort((a, b) => b.ts - a.ts);
}

export const severityRank = { urgent: 0, attention: 1, info: 2 } as const;

/** Priority score for the doctor worklist: unacknowledged urgent first. */
export function priority(alerts: Alert[]) {
  const open = alerts.filter((a) => !a.acknowledged);
  return open.reduce((s, a) => s + (a.severity === "urgent" ? 100 : a.severity === "attention" ? 10 : 1), 0);
}
