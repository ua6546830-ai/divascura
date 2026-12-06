import type { Alert, Patient } from "../types";
import { classifyBP, meanBP } from "../clinical/bp";
import { gmi, timeInRange } from "../clinical/glucose";

const D = 24 * 3600_000;

export interface Snapshot {
  name: string; age: number; conditions: string[]; now: number;
  bpTarget: string;
  bp?: { last?: { value: string; when: string; category: string }; mean7?: string; mean7prev?: string; n7: number; aboveTarget7: number };
  glucose?: { last?: { value: number; context: string; when: string }; tir14: ReturnType<typeof timeInRange>; gmi14: number | null; mean14: number | null; lows14: number };
  hba1c?: { value: number; when: string }[];
  meds: { name: string; dose: string; times: string[]; condition: string }[];
  adherence7: { taken: number; due: number; pct: number | null; missed: string[] };
  nextAppointment?: string;
  openAlerts: { title: string; severity: string; when: string }[];
}

const when = (ts: number) => new Date(ts).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function buildSnapshot(p: Patient, alerts: Alert[], now: number): Snapshot {
  const bp7 = p.bp.filter((r) => r.ts > now - 7 * D);
  const bpPrev = p.bp.filter((r) => r.ts <= now - 7 * D && r.ts > now - 14 * D);
  const lastBP = [...p.bp].sort((a, b) => b.ts - a.ts)[0];
  const g14 = p.glucose.filter((r) => r.ts > now - 14 * D).map((r) => r.mgdl);
  const lastG = [...p.glucose].sort((a, b) => b.ts - a.ts)[0];
  const doses = p.doses.filter((d) => d.scheduledTs > now - 7 * D && d.scheduledTs < now - 2 * 3600_000);
  const taken = doses.filter((d) => d.status === "taken").length;
  const m7 = meanBP(bp7), mp = meanBP(bpPrev);
  const next = p.appointments.filter((a) => a.status === "scheduled" && a.ts > now).sort((a, b) => a.ts - b.ts)[0];
  return {
    name: p.name, age: p.age, conditions: p.conditions, now,
    bpTarget: `<${p.bpTarget.systolic}/${p.bpTarget.diastolic} mmHg (set by clinician)`,
    bp: p.conditions.includes("hypertension") ? {
      last: lastBP && { value: `${lastBP.systolic}/${lastBP.diastolic}`, when: when(lastBP.ts), category: classifyBP(lastBP.systolic, lastBP.diastolic).label },
      mean7: m7 ? `${m7.systolic}/${m7.diastolic}` : undefined,
      mean7prev: mp ? `${mp.systolic}/${mp.diastolic}` : undefined,
      n7: bp7.length,
      aboveTarget7: bp7.filter((r) => r.systolic >= p.bpTarget.systolic || r.diastolic >= p.bpTarget.diastolic).length,
    } : undefined,
    glucose: p.conditions.includes("diabetes") ? {
      last: lastG && { value: lastG.mgdl, context: lastG.context, when: when(lastG.ts) },
      tir14: timeInRange(g14), gmi14: gmi(g14),
      mean14: g14.length ? Math.round(g14.reduce((a, b) => a + b, 0) / g14.length) : null,
      lows14: g14.filter((v) => v < 70).length,
    } : undefined,
    hba1c: p.labs.length ? p.labs.map((l) => ({ value: l.value, when: when(l.ts) })) : undefined,
    meds: p.meds.map((m) => ({ name: m.name, dose: m.dose, times: m.times, condition: m.condition })),
    adherence7: {
      taken, due: doses.length, pct: doses.length ? Math.round((taken / doses.length) * 100) : null,
      missed: doses.filter((d) => d.status !== "taken").map((d) => `${p.meds.find((m) => m.id === d.medId)?.name} · ${when(d.scheduledTs)}`).slice(0, 6),
    },
    nextAppointment: next && `${next.purpose} with ${next.with}, ${when(next.ts)}`,
    openAlerts: alerts.filter((a) => a.patientId === p.id && !a.acknowledged).map((a) => ({ title: a.title, severity: a.severity, when: when(a.ts) })),
  };
}
