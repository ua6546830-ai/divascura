"use client";
import { useState } from "react";
import { AlertTriangle, CheckCircle2, Droplet, HeartPulse } from "lucide-react";
import { useStore } from "@/lib/store";
import { classifyBP, validateBP, type BPResult } from "@/lib/clinical/bp";
import { classifyGlucose, toMgdl, toMmol, validateGlucose, type GlucoseResult } from "@/lib/clinical/glucose";
import { t } from "@/lib/i18n";
import type { GlucoseReading, Role } from "@/lib/types";
import { Pill } from "./ui";

export function LogReading({ actor = "patient" as Role }) {
  const { patient, dispatch, lang } = useStore();
  const has = (c: "diabetes" | "hypertension") => patient.conditions.includes(c);
  const [tab, setTab] = useState<"bp" | "g">(has("hypertension") ? "bp" : "g");
  const [sys, setSys] = useState(""); const [dia, setDia] = useState(""); const [pulse, setPulse] = useState("");
  const [gv, setGv] = useState(""); const [unit, setUnit] = useState<"mgdl" | "mmol">("mgdl"); const [ctx, setCtx] = useState<GlucoseReading["context"]>("fasting");
  const [errors, setErrors] = useState<string[]>([]);
  const [result, setResult] = useState<{ kind: "bp" | "g"; r: BPResult | GlucoseResult; value: string } | null>(null);

  function saveBP() {
    const s = Number(sys), d = Number(dia), p = pulse ? Number(pulse) : undefined;
    const errs = validateBP(s, d, p);
    setErrors(errs.map((e) => e.message));
    if (errs.length) return;
    dispatch({ type: "addBP", patientId: patient.id, systolic: s, diastolic: d, pulse: p, actor });
    setResult({ kind: "bp", r: classifyBP(s, d), value: `${s}/${d} mmHg` });
    setSys(""); setDia(""); setPulse("");
  }
  function saveG() {
    const raw = Number(gv);
    const mg = unit === "mmol" ? toMgdl(raw) : Math.round(raw);
    const err = validateGlucose(mg);
    setErrors(err ? [err] : []);
    if (err) return;
    dispatch({ type: "addGlucose", patientId: patient.id, mgdl: mg, context: ctx, actor });
    setResult({ kind: "g", r: classifyGlucose(mg), value: `${mg} mg/dL (${toMmol(mg)} mmol/L)` });
    setGv("");
  }

  const tabBtn = (id: "bp" | "g", label: string, Icon: typeof Droplet, show: boolean) => show && (
    <button role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setErrors([]); setResult(null); }}
      className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 font-bold transition ${tab === id ? "bg-ink text-paper" : "text-ink/70 hover:bg-sage"}`}>
      <Icon size={18} />{label}
    </button>
  );

  return (
    <div>
      <div role="tablist" className="mb-4 flex gap-1 rounded-full border border-line bg-white p-1">
        {tabBtn("bp", t("bloodPressure", lang), HeartPulse, has("hypertension"))}
        {tabBtn("g", t("glucose", lang), Droplet, has("diabetes"))}
      </div>

      {tab === "bp" ? (
        <form onSubmit={(e) => { e.preventDefault(); saveBP(); }} className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <label className="text-sm font-bold text-stone">Systolic<input className="input mt-1" inputMode="numeric" value={sys} onChange={(e) => setSys(e.target.value)} placeholder="e.g. 138" aria-label="Systolic mmHg" /></label>
            <label className="text-sm font-bold text-stone">Diastolic<input className="input mt-1" inputMode="numeric" value={dia} onChange={(e) => setDia(e.target.value)} placeholder="e.g. 86" aria-label="Diastolic mmHg" /></label>
            <label className="text-sm font-bold text-stone">Pulse<input className="input mt-1" inputMode="numeric" value={pulse} onChange={(e) => setPulse(e.target.value)} placeholder="opt." aria-label="Pulse bpm" /></label>
          </div>
          <button className="btn btn-primary w-full" disabled={!sys || !dia}>{t("save", lang)}</button>
        </form>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); saveG(); }} className="space-y-3">
          <div className="grid grid-cols-[1fr_auto] gap-3">
            <label className="text-sm font-bold text-stone">Glucose<input className="input mt-1" inputMode="decimal" value={gv} onChange={(e) => setGv(e.target.value)} placeholder={unit === "mgdl" ? "e.g. 142" : "e.g. 7.9"} aria-label="Glucose value" /></label>
            <label className="text-sm font-bold text-stone">Unit
              <select className="input mt-1" value={unit} onChange={(e) => setUnit(e.target.value as "mgdl" | "mmol")}><option value="mgdl">mg/dL</option><option value="mmol">mmol/L</option></select>
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["fasting", "before-meal", "after-meal", "bedtime", "random"] as const).map((c) => (
              <button type="button" key={c} onClick={() => setCtx(c)} className={`rounded-full border px-3 py-1 text-sm font-bold ${ctx === c ? "border-ink bg-ink text-paper" : "border-line bg-white"}`}>{c.replace("-", " ")}</button>
            ))}
          </div>
          <button className="btn btn-primary w-full" disabled={!gv}>{t("save", lang)}</button>
        </form>
      )}

      {errors.length > 0 && <div className="mt-3 rounded-xl bg-dangerbg p-3 text-sm font-semibold text-danger" role="alert">{errors.map((e) => <div key={e}>{e}</div>)}</div>}

      {result && (
        <div className={`mt-4 rounded-2xl border p-4 ${result.r.tone === "urgent" ? "border-danger bg-dangerbg" : "border-line bg-ivory"}`} role="status">
          <div className="flex items-center gap-2">
            {result.r.tone === "urgent" ? <AlertTriangle className="text-danger" /> : <CheckCircle2 className="text-green" />}
            <span className="font-serif text-2xl">{result.value}</span>
            <Pill tone={result.r.tone}>{result.r.label}</Pill>
          </div>
          <p className={`mt-2 text-[15px] ${result.r.tone === "urgent" ? "font-bold text-danger" : ""}`}>{result.r.advice}</p>
          <p className="mt-2 text-xs font-semibold text-stone">Classified by fixed rules ({result.kind === "bp" ? "ISH 2020" : "ADA / TIR consensus"}), not by AI. Saved to the shared record{patient.consent.shareWithDoctor ? " and visible to the doctor" : ""}.</p>
        </div>
      )}
    </div>
  );
}
