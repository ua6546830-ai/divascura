"use client";
// Shared longitudinal record for all three portals. Demo persistence: localStorage.
// Swap this provider for a Postgres/Supabase-backed API without touching the UI.
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import type { AppState, AuditEvent, Patient, Role } from "./types";
import { evaluatePatient, mergeAlerts } from "./rules";
import { seedState } from "./seed";
import { validateBP } from "./clinical/bp";
import { validateGlucose } from "./clinical/glucose";

const KEY = "divascura-demo-v1";
const uid = () => Math.random().toString(36).slice(2, 10);

type Action =
  | { type: "load"; state: AppState }
  | { type: "reset"; now?: number }
  | { type: "advance"; hours: number }
  | { type: "addBP"; patientId: string; systolic: number; diastolic: number; pulse?: number; actor: Role }
  | { type: "addGlucose"; patientId: string; mgdl: number; context: Patient["glucose"][number]["context"]; actor: Role }
  | { type: "addA1c"; patientId: string; value: number }
  | { type: "dose"; patientId: string; doseId: string; taken: boolean }
  | { type: "ack"; alertId: string; by: Role; note?: string }
  | { type: "consent"; patientId: string; key: keyof Patient["consent"]; value: boolean }
  | { type: "note"; patientId: string; text: string }
  | { type: "appointment"; patientId: string; apptId: string; status: "attended" | "missed" }
  | { type: "audit"; event: Omit<AuditEvent, "id" | "ts"> }
  | { type: "setActive"; patientId: string };

function withRules(s: AppState): AppState {
  const fresh = s.patients.flatMap((p) => evaluatePatient(p, s.now));
  const merged = mergeAlerts(s.alerts, fresh);
  // keep alerts that still apply or that were acknowledged (history)
  const freshKeys = new Set(fresh.map((a) => a.key));
  return { ...s, alerts: merged.filter((a) => freshKeys.has(a.key) || a.acknowledged) };
}

function log(s: AppState, e: Omit<AuditEvent, "id" | "ts">): AppState {
  return { ...s, audit: [{ ...e, id: uid(), ts: s.now }, ...s.audit].slice(0, 300) };
}

function patch(s: AppState, id: string, f: (p: Patient) => Patient): AppState {
  return { ...s, patients: s.patients.map((p) => (p.id === id ? f(p) : p)) };
}

function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case "load": return a.state;
    case "reset": return seedState(a.now ?? Date.now());
    case "advance": {
      const now = s.now + a.hours * 3600_000;
      const next = { ...s, now, patients: s.patients.map((p) => ({ ...p, doses: p.doses.map((d) => (d.status === "pending" && d.scheduledTs < now - 2 * 3600_000 ? { ...d, status: "missed" as const } : d)) })) };
      return withRules(log(next, { actor: "system", patientId: s.activePatientId, action: `Clock advanced ${a.hours} h`, detail: "Demo time" }));
    }
    case "addBP": {
      if (validateBP(a.systolic, a.diastolic, a.pulse).length) return s;
      const s2 = patch(s, a.patientId, (p) => ({ ...p, bp: [...p.bp, { id: uid(), ts: s.now, systolic: a.systolic, diastolic: a.diastolic, pulse: a.pulse, source: "manual" }] }));
      return withRules(log(s2, { actor: a.actor, patientId: a.patientId, action: "BP reading logged", detail: `${a.systolic}/${a.diastolic} mmHg` }));
    }
    case "addGlucose": {
      if (validateGlucose(a.mgdl)) return s;
      const s2 = patch(s, a.patientId, (p) => ({ ...p, glucose: [...p.glucose, { id: uid(), ts: s.now, mgdl: a.mgdl, context: a.context, source: "manual" }] }));
      return withRules(log(s2, { actor: a.actor, patientId: a.patientId, action: "Glucose logged", detail: `${a.mgdl} mg/dL (${a.context})` }));
    }
    case "addA1c": {
      const s2 = patch(s, a.patientId, (p) => ({ ...p, labs: [...p.labs, { id: uid(), ts: s.now, kind: "HbA1c", value: a.value }] }));
      return log(s2, { actor: "patient", patientId: a.patientId, action: "HbA1c result added", detail: `${a.value}%` });
    }
    case "dose": {
      const s2 = patch(s, a.patientId, (p) => ({ ...p, doses: p.doses.map((d) => (d.id === a.doseId ? { ...d, status: a.taken ? "taken" : "pending", takenTs: a.taken ? s.now : undefined } : d)) }));
      return withRules(log(s2, { actor: "patient", patientId: a.patientId, action: a.taken ? "Dose marked taken" : "Dose unmarked" }));
    }
    case "ack": {
      const al = s.alerts.find((x) => x.id === a.alertId);
      const s2 = { ...s, alerts: s.alerts.map((x) => (x.id === a.alertId ? { ...x, acknowledged: { by: a.by, ts: s.now, note: a.note } } : x)) };
      return log(s2, { actor: a.by, patientId: al?.patientId ?? s.activePatientId, action: "Alert acknowledged", detail: `${al?.title ?? ""}${a.note ? ` · ${a.note}` : ""}` });
    }
    case "consent": {
      const s2 = patch(s, a.patientId, (p) => ({ ...p, consent: { ...p.consent, [a.key]: a.value } }));
      return withRules(log(s2, { actor: "patient", patientId: a.patientId, action: "Consent changed", detail: `${a.key} → ${a.value ? "on" : "off"}` }));
    }
    case "note": {
      const s2 = patch(s, a.patientId, (p) => ({ ...p, notes: [{ id: uid(), ts: s.now, text: a.text, author: "Doctor (demo)" }, ...p.notes] }));
      return log(s2, { actor: "doctor", patientId: a.patientId, action: "Clinical note added" });
    }
    case "appointment": {
      const s2 = patch(s, a.patientId, (p) => ({ ...p, appointments: p.appointments.map((x) => (x.id === a.apptId ? { ...x, status: a.status } : x)) }));
      return withRules(log(s2, { actor: "patient", patientId: a.patientId, action: `Appointment marked ${a.status}` }));
    }
    case "audit": return log(s, a.event);
    case "setActive": return { ...s, activePatientId: a.patientId };
  }
}

interface Ctx {
  state: AppState;
  ready: boolean;
  dispatch: (a: Action) => void;
  patient: Patient;
  role: Role;
  setRole: (r: Role) => void;
  lang: "en" | "ur";
  setLang: (l: "en" | "ur") => void;
}

interface UI { ready: boolean; role: Role; lang: "en" | "ur" }

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => seedState(Date.UTC(2026, 11, 6, 9, 0)));
  const [ui, setUi] = useReducer((u: UI, patch: Partial<UI>) => ({ ...u, ...patch }), { ready: false, role: "patient", lang: "en" });
  const { ready, role, lang } = ui;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? (JSON.parse(raw) as AppState) : null;
      dispatch({ type: "load", state: parsed?.version === 1 ? parsed : seedState(Date.now()) });
      setUi({ ready: true, role: (localStorage.getItem(KEY + ":role") as Role) || "patient", lang: (localStorage.getItem(KEY + ":lang") as "en" | "ur") || "en" });
    } catch { dispatch({ type: "reset" }); setUi({ ready: true }); }
  }, []);

  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(state)); }, [state, ready]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  }, [lang]);

  const setRole = useCallback((r: Role) => { setUi({ role: r }); localStorage.setItem(KEY + ":role", r); }, []);
  const setLang = useCallback((l: "en" | "ur") => { setUi({ lang: l }); localStorage.setItem(KEY + ":lang", l); }, []);
  const patient = state.patients.find((p) => p.id === state.activePatientId) ?? state.patients[0];

  const value = useMemo(() => ({ state, ready, dispatch, patient, role, setRole, lang, setLang }), [state, ready, patient, role, setRole, lang, setLang]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside StoreProvider");
  return c;
}
