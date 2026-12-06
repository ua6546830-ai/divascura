// Deterministic glucose classification. Ranges: International Consensus on Time in Range
// (Battelino et al., Diabetes Care 2019) and ADA Standards of Care. Targets are individualised
// by clinicians; these are general reference bands for flags only. Never calls an AI model.

export type GlucoseBand = "very-low" | "low" | "in-range" | "high" | "very-high";

export const toMmol = (mgdl: number) => Math.round((mgdl / 18.016) * 10) / 10;
export const toMgdl = (mmol: number) => Math.round(mmol * 18.016);

export function validateGlucose(mgdl: number): string | null {
  if (!Number.isFinite(mgdl) || mgdl < 20 || mgdl > 600) return "Glucose should be between 20 and 600 mg/dL (1.1–33.3 mmol/L).";
  return null;
}

export interface GlucoseResult { band: GlucoseBand; label: string; tone: "ok" | "watch" | "high" | "urgent"; advice: string }

export function classifyGlucose(mgdl: number): GlucoseResult {
  if (mgdl < 54)
    return { band: "very-low", label: "Very low (level 2)", tone: "urgent", advice: "Take 15 g fast-acting sugar now (e.g. half a glass of juice), re-check in 15 minutes. If you cannot swallow safely or feel confused, someone must call 1122." };
  if (mgdl < 70)
    return { band: "low", label: "Low (level 1)", tone: "high", advice: "Take 15 g fast-acting sugar and re-check in 15 minutes." };
  if (mgdl <= 180) return { band: "in-range", label: "In range", tone: "ok", advice: "Within the 70–180 mg/dL reference range." };
  if (mgdl <= 250) return { band: "high", label: "High", tone: "watch", advice: "Above range. Drink water, follow your plan and re-check later." };
  return { band: "very-high", label: "Very high", tone: "high", advice: "Very high. Re-check soon. If it stays above 300 mg/dL or you feel unwell (vomiting, drowsy, very thirsty), contact your doctor today." };
}

export interface TIR { veryLow: number; low: number; inRange: number; high: number; veryHigh: number; n: number }

/** Percentage of readings in each consensus band. With fingerstick data this is an estimate, not CGM TIR. */
export function timeInRange(values: number[]): TIR {
  const n = values.length;
  const pct = (f: (v: number) => boolean) => (n ? Math.round((values.filter(f).length / n) * 100) : 0);
  return {
    veryLow: pct((v) => v < 54),
    low: pct((v) => v >= 54 && v < 70),
    inRange: pct((v) => v >= 70 && v <= 180),
    high: pct((v) => v > 180 && v <= 250),
    veryHigh: pct((v) => v > 250),
    n,
  };
}

/** Glucose Management Indicator (Bergenstal 2018): GMI(%) = 3.31 + 0.02392 × mean mg/dL. CGM estimate, not lab HbA1c. */
export function gmi(values: number[]) {
  if (!values.length) return null;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return Math.round((3.31 + 0.02392 * mean) * 10) / 10;
}
