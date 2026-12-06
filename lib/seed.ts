// Simulated demo data only. These people do not exist.
import type { AppState, BPReading, DoseEvent, GlucoseReading, Medication, Patient } from "./types";
import { evaluatePatient, mergeAlerts } from "./rules";

const H = 3600_000, D = 24 * H;

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function atHour(dayStart: number, h: number, m = 0) { return dayStart + h * H + m * 60_000; }
export function startOfDay(ts: number) { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }

function genBP(id: string, now: number, days: number, base: [number, number], drift: number, r: () => number, skip: (d: number, slot: number) => boolean): BPReading[] {
  const out: BPReading[] = [];
  const today = startOfDay(now);
  for (let d = days; d >= 0; d--) {
    for (const [slot, hr] of [[0, 8], [1, 20]] as const) {
      const ts = atHour(today - d * D, hr, Math.floor(r() * 40));
      if (ts > now - H || skip(d, slot)) continue;
      const trend = ((days - d) / days) * drift;
      const s = Math.round(base[0] + trend + (r() - 0.5) * 14 + (slot ? 4 : 0));
      const di = Math.round(base[1] + trend / 2 + (r() - 0.5) * 8);
      out.push({ id: `${id}-bp-${d}-${slot}`, ts, systolic: s, diastolic: di, pulse: Math.round(68 + r() * 16), source: d % 3 === 0 ? "device-import" : "manual", context: slot ? "evening" : "morning" });
    }
  }
  return out;
}

function genGlucose(id: string, now: number, days: number, fasting: number, post: number, r: () => number, skip: (d: number, slot: number) => boolean, lows: number[] = []): GlucoseReading[] {
  const out: GlucoseReading[] = [];
  const today = startOfDay(now);
  for (let d = days; d >= 0; d--) {
    for (const [slot, hr, ctx] of [[0, 7, "fasting"], [1, 19, "after-meal"]] as const) {
      const ts = atHour(today - d * D, hr, Math.floor(r() * 30));
      if (ts > now - H || skip(d, slot)) continue;
      let v = Math.round((slot ? post : fasting) + (r() - 0.5) * (slot ? 60 : 30));
      if (lows.includes(d) && slot === 0) v = 64;
      out.push({ id: `${id}-g-${d}-${slot}`, ts, mgdl: v, context: ctx, source: d % 2 === 0 ? "device-import" : "manual" });
    }
  }
  return out;
}

function genDoses(meds: Medication[], now: number, days: number, r: () => number, missRate: number): DoseEvent[] {
  const out: DoseEvent[] = [];
  const today = startOfDay(now);
  for (let d = days; d >= 0; d--) for (const m of meds) for (const t of m.times) {
    const [hh, mm] = t.split(":").map(Number);
    const ts = atHour(today - d * D, hh, mm);
    if (ts > now + 12 * H) continue;
    const past = ts < now - 2 * H;
    const missed = past && d > 0 && r() < missRate;
    out.push({ id: `${m.id}-${d}-${t}`, medId: m.id, scheduledTs: ts, status: !past ? "pending" : missed ? "missed" : "taken", takenTs: past && !missed ? ts + Math.floor(r() * 50) * 60_000 : undefined });
  }
  return out;
}

export function seedState(now = Date.now()): AppState {
  const today = startOfDay(now);

  const nMeds: Medication[] = [
    { id: "n-met", name: "Metformin", dose: "500 mg", times: ["08:00", "20:00"], condition: "diabetes" },
    { id: "n-aml", name: "Amlodipine", dose: "5 mg", times: ["08:00"], condition: "hypertension" },
  ];
  const r1 = rng(11);
  const nasreen: Patient = {
    id: "nasreen", name: "Nasreen Akhtar", age: 56, sex: "F", city: "Karachi",
    conditions: ["diabetes", "hypertension"],
    bpTarget: { systolic: 140, diastolic: 90 },
    plan: { bpEveryHours: 12, glucoseEveryHours: 12 },
    caregiver: { name: "Sana", relation: "Daughter", phone: "+92 300 0000000" },
    bp: genBP("n", now, 13, [146, 92], -6, r1, () => false),
    glucose: genGlucose("n", now, 13, 150, 205, r1, () => false),
    labs: [{ id: "n-a1c-1", ts: today - 92 * D, kind: "HbA1c", value: 8.1 }],
    meds: nMeds,
    doses: genDoses(nMeds, now, 7, r1, 0.12),
    appointments: [
      { id: "n-ap-1", ts: today - 30 * D + 11 * H, with: "Clinic physician", purpose: "Diabetes & BP review", status: "attended" },
      { id: "n-ap-2", ts: today + 6 * D + 11 * H, with: "Clinic physician", purpose: "3-month review + HbA1c", status: "scheduled" },
    ],
    consent: { shareWithDoctor: true, caregiverAlerts: true, caregiverSeesReadings: true },
    notes: [{ id: "n-note-1", ts: today - 30 * D + 12 * H, author: "Clinic physician", text: "Started home BP and glucose monitoring twice daily. Review in 3 months with HbA1c." }],
  };

  const iMeds: Medication[] = [{ id: "i-los", name: "Losartan", dose: "50 mg", times: ["09:00"], condition: "hypertension" }];
  const r2 = rng(22);
  const imran: Patient = {
    id: "imran", name: "Imran Qureshi", age: 62, sex: "M", city: "Lahore",
    conditions: ["hypertension"], bpTarget: { systolic: 140, diastolic: 90 },
    plan: { bpEveryHours: 24, glucoseEveryHours: 24 },
    caregiver: { name: "Bilal", relation: "Son", phone: "+92 300 0000001" },
    bp: genBP("i", now, 13, [150, 94], 4, r2, (d, s) => s === 1 || d < 2),
    glucose: [], labs: [], meds: iMeds,
    doses: genDoses(iMeds, now, 7, r2, 0.3),
    appointments: [{ id: "i-ap-1", ts: today - 1 * D + 10 * H, with: "Cardiology clinic", purpose: "BP follow-up", status: "scheduled" }],
    consent: { shareWithDoctor: true, caregiverAlerts: true, caregiverSeesReadings: false },
    notes: [],
  };

  const fMeds: Medication[] = [{ id: "f-sit", name: "Sitagliptin + Metformin", dose: "50/500 mg", times: ["08:30", "20:30"], condition: "diabetes" }];
  const r3 = rng(33);
  const farah: Patient = {
    id: "farah", name: "Farah Naz", age: 47, sex: "F", city: "Hyderabad",
    conditions: ["diabetes"], bpTarget: { systolic: 130, diastolic: 80 },
    plan: { bpEveryHours: 24, glucoseEveryHours: 12 },
    bp: [], glucose: genGlucose("f", now, 13, 120, 170, r3, () => false, [0]),
    labs: [{ id: "f-a1c-1", ts: today - 60 * D, kind: "HbA1c", value: 7.2 }],
    meds: fMeds, doses: genDoses(fMeds, now, 7, r3, 0.05), appointments: [],
    consent: { shareWithDoctor: true, caregiverAlerts: false, caregiverSeesReadings: false },
    notes: [],
  };

  const patients = [nasreen, imran, farah];
  const alerts = mergeAlerts([], patients.flatMap((p) => evaluatePatient(p, now)));
  return { version: 1, now, patients, alerts, audit: [{ id: "a0", ts: now, actor: "system", patientId: "nasreen", action: "Demo data loaded", detail: "Simulated patients" }], activePatientId: "nasreen" };
}
