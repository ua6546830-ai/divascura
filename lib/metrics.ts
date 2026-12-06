import type { Patient } from "./types";
import { meanBP } from "./clinical/bp";
import { gmi, timeInRange } from "./clinical/glucose";
const D = 86400000;
const startOfToday = (ts: number) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };

export function metrics(p: Patient, now: number) {
  const bp7 = p.bp.filter((r) => r.ts > now - 7 * D);
  const bpPrev = p.bp.filter((r) => r.ts <= now - 7 * D && r.ts > now - 14 * D);
  const g14 = p.glucose.filter((r) => r.ts > now - 14 * D).map((r) => r.mgdl);
  const lastBP = [...p.bp].sort((a, b) => b.ts - a.ts)[0];
  const lastG = [...p.glucose].sort((a, b) => b.ts - a.ts)[0];
  const doses7 = p.doses.filter((d) => d.scheduledTs > now - 7 * D && d.scheduledTs < now - 2 * 3600000);
  const taken = doses7.filter((d) => d.status === "taken").length;
  const a1c = [...p.labs].sort((a, b) => b.ts - a.ts)[0];
  const bpDays = new Set(p.bp.filter((r) => r.ts > startOfToday(now) - 6 * D).map((r) => new Date(r.ts).toDateString())).size;
  return {
    lastBP, lastG, bp7mean: meanBP(bp7), bpPrevMean: meanBP(bpPrev),
    aboveTarget7: bp7.filter((r) => r.systolic >= p.bpTarget.systolic || r.diastolic >= p.bpTarget.diastolic).length, n7: bp7.length,
    tir: timeInRange(g14), gmi: gmi(g14), lows14: g14.filter((v) => v < 70).length,
    adherence: doses7.length ? Math.round((taken / doses7.length) * 100) : null, taken, due: doses7.length,
    a1c, monitoringDays7: Math.min(7, bpDays),
  };
}
