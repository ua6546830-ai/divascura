"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Bot, Check, HeartPulse, RotateCcw, ShieldAlert, Stethoscope, Users, Clock } from "lucide-react";
import { useStore } from "@/lib/store";
import { buildSnapshot } from "@/lib/agent/snapshot";
import type { AgentReply } from "@/lib/agent/local";
import { classifyBP } from "@/lib/clinical/bp";
import { classifyGlucose } from "@/lib/clinical/glucose";
import { AlertItem } from "@/components/AlertItem";
import { BPChart } from "@/components/Charts";
import { Card, PageHead, Pill } from "@/components/ui";

const STEPS = [
  { who: "Meet", icon: HeartPulse, title: "Nasreen, 56, Karachi", text: "Type 2 diabetes and hypertension. Two conditions, one person. Her daughter Sana is her caregiver. All data here is simulated." },
  { who: "Patient", icon: HeartPulse, title: "Morning: she logs BP and sugar", text: "One record for both conditions. Fixed clinical rules classify each reading instantly. No AI in the safety path." },
  { who: "AI agent", icon: Bot, title: "She asks in Roman Urdu", text: "The agent routes the question, reads her record through tools and answers in her language, grounded in her own numbers." },
  { who: "Rules engine", icon: Clock, title: "Evening passes: nothing logged", text: "The deterministic engine notices the missed BP reading, sugar check and evening dose." },
  { who: "Caregiver", icon: Users, title: "Sana is alerted, with consent", text: "Only because Nasreen allowed it. Sana calls her mother and acknowledges. The record notes who acted and when." },
  { who: "Safety", icon: ShieldAlert, title: "Next morning: a very high reading", text: "184/112 triggers urgent-care guidance immediately, and an urgent alert to Sana and the doctor." },
  { who: "Doctor", icon: Stethoscope, title: "The doctor sees one combined picture", text: "Worklist puts Nasreen first; the gap is visible in the trend; the AI drafts a pre-visit summary; every action is audited." },
] as const;

export default function Demo() {
  const { state, dispatch, ready, setRole } = useStore();
  const [step, setStep] = useState(0);
  const [reply, setReply] = useState<AgentReply | null>(null);
  const [busy, setBusy] = useState(false);
  const n = state.patients.find((p) => p.id === "nasreen")!;

  async function go(next: number) {
    if (next === 1) {
      dispatch({ type: "reset" });
      dispatch({ type: "addBP", patientId: "nasreen", systolic: 152, diastolic: 96, pulse: 78, actor: "patient" });
      dispatch({ type: "addGlucose", patientId: "nasreen", mgdl: 168, context: "fasting", actor: "patient" });
    }
    if (next === 2) {
      setBusy(true);
      const snapshot = buildSnapshot(n, state.alerts, state.now);
      const r = await fetch("/api/agent", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: "Meri sugar aur BP kaisi hai is hafte?", snapshot }) }).then((x) => x.json());
      setReply(r); setBusy(false);
    }
    if (next === 3) dispatch({ type: "advance", hours: 15 });
    if (next === 5) { dispatch({ type: "advance", hours: 10 }); dispatch({ type: "addBP", patientId: "nasreen", systolic: 184, diastolic: 112, actor: "patient" }); }
    setStep(next);
  }

  if (!ready) return <div className="h-96 animate-pulse rounded-3xl bg-sage/60" />;
  const alertsFor = (r: "caregiver" | "doctor") => state.alerts.filter((a) => a.patientId === "nasreen" && a.audience.includes(r));
  const lastBP = [...n.bp].sort((a, b) => b.ts - a.ts)[0];
  const lastG = [...n.glucose].sort((a, b) => b.ts - a.ts)[0];
  const S = STEPS[step];

  return (
    <div>
      <PageHead kicker="Guided demo · about 60 seconds" title="One loop, both conditions, three people"
        sub="Each step performs a real action in the MVP: the same record, rules engine, AI agent and portals you can open from the menu."
        right={<button className="btn btn-ghost" onClick={() => { dispatch({ type: "reset" }); setReply(null); setStep(0); }}><RotateCcw size={16} />Restart</button>} />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <ol className="card h-fit p-3">
          {STEPS.map((s, i) => (
            <li key={i}>
              <button disabled={i > step} onClick={() => setStep(i)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${i === step ? "bg-ink text-paper" : i < step ? "hover:bg-sage" : "opacity-45"}`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-extrabold ${i === step ? "bg-gold text-ink" : i < step ? "bg-sage text-deep" : "bg-line"}`}>{i < step ? <Check size={16} /> : i + 1}</span>
                <span><span className={`block text-[11px] font-extrabold uppercase tracking-wider ${i === step ? "text-gold" : "text-copper"}`}>{s.who}</span><span className="block text-[15px] font-bold leading-tight">{s.title}</span></span>
              </button>
            </li>
          ))}
        </ol>

        <Card className="min-h-[520px]">
          <div className="kicker mb-1">Step {step + 1} of {STEPS.length} · {S.who}</div>
          <h2 className="font-serif text-4xl leading-tight">{S.title}</h2>
          <p className="mt-2 max-w-2xl text-[17px] text-stone">{S.text}</p>

          <div className="mt-6">
            {step === 0 && (
              <div className="grid gap-4 sm:grid-cols-3">
                {[["Patient", "Nasreen logs readings, takes medicines, asks the AI."], ["Caregiver", "Sana gets alerts only when something is missed or urgent."], ["Doctor", "Sees diabetes and BP trends, gaps and an AI summary."]].map(([a, b]) => (
                  <div key={a} className="rounded-2xl bg-ivory p-4"><div className="font-serif text-2xl">{a}</div><p className="text-[15px] text-stone">{b}</p></div>
                ))}
              </div>
            )}
            {step === 1 && lastBP && lastG && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Reading label="Blood pressure" value={`${lastBP.systolic}/${lastBP.diastolic}`} unit="mmHg" r={classifyBP(lastBP.systolic, lastBP.diastolic)} src="ISH 2020" />
                <Reading label="Fasting sugar" value={`${lastG.mgdl}`} unit="mg/dL" r={classifyGlucose(lastG.mgdl)} src="ADA / TIR consensus" />
              </div>
            )}
            {step === 2 && (
              <div className="space-y-3">
                <div className="ml-auto w-fit rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-paper">Meri sugar aur BP kaisi hai is hafte?</div>
                {busy && <div className="text-sm font-semibold text-stone">Agents reading the record…</div>}
                {reply && <>
                  <div className="max-w-2xl whitespace-pre-wrap rounded-2xl rounded-bl-md bg-sage px-4 py-3">{reply.answer}</div>
                  <ol className="flex flex-wrap gap-2 text-xs">{reply.trace.map((t, i) => <li key={i} className="chip border border-line bg-white text-ink">{t.agent}{t.tool ? ` → ${t.tool}` : ""}</li>)}</ol>
                  <p className="text-xs font-semibold text-stone">{reply.mode === "live" ? "Live Claude agent" : "Offline agent (no AI key set on this deployment)"}. Unlike a fixed FAQ bot, it answers from this patient's own record.</p>
                </>}
              </div>
            )}
            {(step === 3 || step === 4) && (
              <div className="space-y-3">
                {alertsFor("caregiver").filter((a) => a.kind.startsWith("missed")).map((a) => <AlertItem key={a.id} a={a} role="caregiver" showPatient={step === 4 ? "to Sana" : undefined} />)}
              </div>
            )}
            {step === 5 && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-danger bg-dangerbg p-4">
                  <div className="font-serif text-3xl text-danger">184/112 mmHg · Very high</div>
                  <p className="mt-1 font-bold text-danger">{classifyBP(184, 112).advice}</p>
                  <p className="mt-2 text-xs font-semibold text-stone">Shown by the fixed rule (≥180/110) the moment the reading is saved. The AI is never consulted for this.</p>
                </div>
                {alertsFor("caregiver").filter((a) => a.kind === "urgent-bp").map((a) => <AlertItem key={a.id} a={a} role="caregiver" />)}
              </div>
            )}
            {step === 6 && (
              <div className="space-y-4">
                <BPChart data={n.bp} now={state.now} target={n.bpTarget} gapHours={14} height={220} />
                <div className="flex flex-wrap gap-2">
                  <Pill tone="urgent">{alertsFor("doctor").filter((a) => !a.acknowledged).length} open alerts for the doctor</Pill>
                  <Pill tone="info">{state.audit.filter((a) => a.patientId === "nasreen").length} audited events</Pill>
                </div>
                <Link href="/doctor/nasreen" onClick={() => { setRole("doctor"); dispatch({ type: "setActive", patientId: "nasreen" }); }} className="btn btn-primary">Open Nasreen in the doctor portal <ArrowRight size={17} /></Link>
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
            <span className="text-sm font-semibold text-stone">Demo time: {new Date(state.now).toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" })}</span>
            {step < STEPS.length - 1
              ? <button className="btn btn-primary" onClick={() => go(step + 1)} disabled={busy}>{step === 0 ? "Start the demo" : "Next"} <ArrowRight size={17} /></button>
              : <Link className="btn btn-ghost" href="/caregiver">See the caregiver portal</Link>}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Reading({ label, value, unit, r, src }: { label: string; value: string; unit: string; r: { label: string; tone: "ok" | "watch" | "high" | "urgent"; advice: string }; src: string }) {
  return (
    <div className="rounded-2xl bg-ivory p-5">
      <div className="text-sm font-bold text-stone">{label}</div>
      <div className="mt-1 flex items-baseline gap-2"><span className="font-serif text-5xl">{value}</span><span className="font-bold text-stone">{unit}</span></div>
      <div className="mt-2"><Pill tone={r.tone}>{r.label}</Pill></div>
      <p className="mt-2 text-[15px]">{r.advice}</p>
      <p className="mt-2 text-xs font-semibold text-stone">Rule source: {src}</p>
    </div>
  );
}
