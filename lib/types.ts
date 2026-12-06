export type Role = "patient" | "caregiver" | "doctor";
export type Condition = "diabetes" | "hypertension";

export interface BPReading {
  id: string;
  ts: number; // epoch ms
  systolic: number;
  diastolic: number;
  pulse?: number;
  source: "manual" | "device-import";
  context?: "morning" | "evening" | "other";
}

export interface GlucoseReading {
  id: string;
  ts: number;
  mgdl: number;
  context: "fasting" | "before-meal" | "after-meal" | "bedtime" | "random" | "cgm";
  source: "manual" | "device-import";
}

export interface LabResult {
  id: string;
  ts: number;
  kind: "HbA1c";
  value: number; // %
}

export interface Medication {
  id: string;
  name: string; // generic name as prescribed (therapy-agnostic)
  dose: string;
  times: string[]; // "08:00"
  condition: Condition;
}

export interface DoseEvent {
  id: string;
  medId: string;
  scheduledTs: number;
  takenTs?: number;
  status: "taken" | "missed" | "pending";
}

export interface Appointment {
  id: string;
  ts: number;
  with: string;
  purpose: string;
  status: "scheduled" | "attended" | "missed";
}

export interface Consent {
  shareWithDoctor: boolean;
  caregiverAlerts: boolean;
  caregiverSeesReadings: boolean;
}

export type AlertKind =
  | "urgent-bp"
  | "hypo"
  | "severe-hypo"
  | "very-high-glucose"
  | "missed-bp"
  | "missed-glucose"
  | "missed-dose"
  | "missed-appointment"
  | "sustained-high-bp";

export type Severity = "urgent" | "attention" | "info";

export interface Alert {
  id: string;
  key: string; // de-duplication key
  patientId: string;
  ts: number;
  kind: AlertKind;
  severity: Severity;
  title: string;
  detail: string;
  audience: Role[];
  acknowledged?: { by: Role; ts: number; note?: string };
}

export interface AuditEvent {
  id: string;
  ts: number;
  actor: Role | "system" | "ai";
  patientId: string;
  action: string;
  detail?: string;
}

export interface Note {
  id: string;
  ts: number;
  text: string;
  author: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  sex: "F" | "M";
  city: string;
  conditions: Condition[];
  bpTarget: { systolic: number; diastolic: number };
  plan: { bpEveryHours: number; glucoseEveryHours: number };
  caregiver?: { name: string; relation: string; phone: string };
  bp: BPReading[];
  glucose: GlucoseReading[];
  labs: LabResult[];
  meds: Medication[];
  doses: DoseEvent[];
  appointments: Appointment[];
  consent: Consent;
  notes: Note[];
}

export interface AppState {
  version: number;
  now: number; // demo clock
  patients: Patient[];
  alerts: Alert[];
  audit: AuditEvent[];
  activePatientId: string;
}
