// Deterministic BP classification. Thresholds: ISH 2020 Global Hypertension Practice Guidelines
// (office BP). Urgent threshold 180/110 is used only to trigger an "act now" message.
// This logic never calls an AI model.

export type BPCategory = "low" | "normal" | "high-normal" | "grade-1" | "grade-2" | "urgent";

export interface BPResult {
  category: BPCategory;
  label: string;
  tone: "ok" | "watch" | "high" | "urgent";
  advice: string;
}

export interface ValidationError { field: string; message: string }

export function validateBP(systolic: number, diastolic: number, pulse?: number): ValidationError[] {
  const errs: ValidationError[] = [];
  if (!Number.isFinite(systolic) || systolic < 60 || systolic > 260)
    errs.push({ field: "systolic", message: "Systolic should be between 60 and 260 mmHg." });
  if (!Number.isFinite(diastolic) || diastolic < 30 || diastolic > 160)
    errs.push({ field: "diastolic", message: "Diastolic should be between 30 and 160 mmHg." });
  if (Number.isFinite(systolic) && Number.isFinite(diastolic) && diastolic >= systolic)
    errs.push({ field: "diastolic", message: "Diastolic must be lower than systolic. Please re-check the reading." });
  if (pulse !== undefined && (!Number.isFinite(pulse) || pulse < 30 || pulse > 220))
    errs.push({ field: "pulse", message: "Pulse should be between 30 and 220 bpm." });
  return errs;
}

export function classifyBP(systolic: number, diastolic: number): BPResult {
  if (systolic >= 180 || diastolic >= 110)
    return {
      category: "urgent",
      label: "Very high",
      tone: "urgent",
      advice:
        "Sit quietly for 5 minutes and measure again. If it stays this high, or you have chest pain, breathlessness, severe headache, weakness or confusion, get emergency care now (call 1122 or go to the nearest emergency department).",
    };
  if (systolic < 90 || diastolic < 60)
    return {
      category: "low",
      label: "Low",
      tone: "watch",
      advice: "Low reading. If you feel dizzy or faint, sit or lie down and contact your doctor.",
    };
  if (systolic >= 160 || diastolic >= 100)
    return { category: "grade-2", label: "Grade 2 hypertension range", tone: "high", advice: "Higher than target. Your care team will see this reading. Keep taking medicines as prescribed and re-check later today." };
  if (systolic >= 140 || diastolic >= 90)
    return { category: "grade-1", label: "Grade 1 hypertension range", tone: "high", advice: "Above the usual target. Re-check at your next scheduled time; repeated readings help your doctor decide." };
  if (systolic >= 130 || diastolic >= 85)
    return { category: "high-normal", label: "High-normal", tone: "watch", advice: "Slightly above normal. Keep monitoring as planned." };
  return { category: "normal", label: "Normal", tone: "ok", advice: "In the normal range. Keep it up." };
}

export function isAboveTarget(s: number, d: number, target: { systolic: number; diastolic: number }) {
  return s >= target.systolic || d >= target.diastolic;
}

export function meanBP(readings: { systolic: number; diastolic: number }[]) {
  if (!readings.length) return null;
  const s = readings.reduce((a, r) => a + r.systolic, 0) / readings.length;
  const d = readings.reduce((a, r) => a + r.diastolic, 0) / readings.length;
  return { systolic: Math.round(s), diastolic: Math.round(d) };
}
