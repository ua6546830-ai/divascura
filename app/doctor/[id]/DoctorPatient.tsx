"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, FileText, Lock, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { metrics } from "@/lib/metrics";
import { buildSnapshot } from "@/lib/agent/snapshot";
import type { AgentReply } from "@/lib/agent/local";
import { BPChart, GlucoseChart } from "@/components/Charts";
import { AlertItem } from "@/components/AlertItem";
import { Card, CardHead, PageHead, Pill, Stat, fmt } from "@/components/ui";

export default function DoctorPatient({ id }: { id: string }) {
  const { state, ready, dispatch } = useStore();
  const [summary, setSummary] = useState<AgentReply | null>(null);
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState("");
  if (!ready) return <div className="h-96 animate-pulse rounded-3xl bg-sage/60" />;
  const p = state.patients.find((x) => x.id === id);
  if (!p) return <p>Patient not found. <Link className="underline" href="/doctor">Back</Link></p>;
  if (!p.consent.shareWithDoctor) return <Card><Lock /> <p className="mt-2">{p.name} has not shared their record with you.</p></Card>;
  const m = metrics(p, state.now);
  const alerts = state.alerts.filter((a) => a.patientId === p.id && a.audience.includes("doctor"));
  const audit = state.audit.filter((a) => a.patientId === p.id).slice(0, 12);
  const hasBP = p.conditions.includes("hypertension"), hasDM = p.conditions.includes("diabetes");

  async function summarise() {
    setLoading(true);
    const snapshot = buildSnapshot(p!, state.alerts, state.now);
    const r = await fetch("/api/agent", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: "Prepare the pre-visit summary.", snapshot, audience: "clinician" }) });
    const j = (await r.json()) as AgentReply;
    setSummary(j); setLoading(false);
    dispatch({ type: "audit", event: { actor: "ai", patientId: p!.id, action: "AI clinical summary generated", detail: j.mode } });
  }

  return (
    <div>
      <Link href="/doctor" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-stone hover:text-ink"><ArrowLeft size={16} />Worklist</Link>
      <PageHead kicker={`Doctor portal · ${p.conditions.map((c) => (c === "diabetes" ? "Type 2 diabetes" : "Hypertension")).join(" + ")}`} title={p.name}
        sub={`${p.age} · ${p.sex === "F" ? "Female" : "Male"} · ${p.city} · BP target <${p.bpTarget.systolic}/${p.bpTarget.diastolic} · monitoring every ${p.plan.bpEveryHours} h`}
        right={<Link href="/patient/report" onClick={() => dispatch({ type: "setActive", patientId: p.id })} className="btn btn-ghost"><FileText size={17} />Printable report</Link>} />

      <div className="card mb-6 grid grid-cols-2 gap-6 p-6 lg:grid-cols-5">
        {hasBP && <Stat label="BP 7-day mean" value={m.bp7mean ? `${m.bp7mean.systolic}/${m.bp7mean.diastolic}` : "—"} unit="mmHg" sub={m.bpPrevMean ? `prev. ${m.bpPrevMean.systolic}/${m.bpPrevMean.diastolic}` : undefined} />}
        {hasBP && <Stat label="Above target (7 d)" value={`${m.aboveTarget7}/${m.n7}`} sub="readings" />}
        {hasDM && <Stat label="Glucose 70–180 (14 d)" value={`${m.tir.inRange}%`} sub={`${m.lows14} below 70 · n=${m.tir.n}`} />}
        {hasDM && <Stat label="Lab HbA1c" value={m.a1c ? `${m.a1c.value}%` : "—"} sub={m.a1c ? fmt(m.a1c.ts, { day: "numeric", month: "short", year: "numeric" }) : undefined} />}
        <Stat label="Adherence (7 d)" value={`${m.adherence ?? "—"}%`} sub={`${m.taken}/${m.due} doses`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {hasBP && <Card><CardHead kicker="Home BP · 14 days" title="Blood pressure" /><BPChart data={p.bp} now={state.now} target={p.bpTarget} gapHours={p.plan.bpEveryHours + 2} height={260} /></Card>}
          {hasDM && <Card><CardHead kicker="Glucose · 14 days" title="Blood sugar" right={<span className="text-xs font-bold text-stone">fingerstick / device import</span>} /><GlucoseChart data={p.glucose} now={state.now} gapHours={p.plan.glucoseEveryHours + 2} height={260} /></Card>}
          <Card>
            <CardHead kicker="Medicines" title="Prescribed & adherence" />
            <ul className="divide-y divide-line">
              {p.meds.map((med) => {
                const ds = p.doses.filter((d) => d.medId === med.id && d.scheduledTs < state.now - 2 * 3600000 && d.scheduledTs > state.now - 7 * 86400000);
                const tk = ds.filter((d) => d.status === "taken").length;
                return <li key={med.id} className="flex items-center justify-between py-3"><span><b>{med.name}</b> {med.dose} · {med.times.join(", ")}</span><Pill tone={ds.length && tk / ds.length < 0.8 ? "high" : "ok"}>{tk}/{ds.length} taken</Pill></li>;
              })}
            </ul>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-gold/60">
            <CardHead kicker="AI clinical reporting agent" title="Pre-visit summary" right={<Sparkles className="text-goldtext" />} />
            {summary ? (
              <>
                <div className="whitespace-pre-wrap rounded-xl bg-ivory p-4 text-[15px] leading-relaxed">{summary.answer}</div>
                <p className="mt-2 text-xs font-semibold text-stone">{summary.mode === "live" ? "Generated by Claude via record tools" : "Offline template agent (no AI key set)"} · {summary.trace.filter((s) => s.tool).length} tool reads · draft for clinician judgement, not a decision.</p>
              </>
            ) : <p className="text-stone">Summarises BP, glucose, adherence and gaps across both conditions in seconds, with numbers taken only from the record.</p>}
            <button className="btn btn-primary mt-4 w-full" onClick={summarise} disabled={loading}>{loading ? "Agents reading record…" : summary ? "Regenerate" : "Generate summary"}</button>
          </Card>

          <Card>
            <CardHead kicker="Rules engine" title="Alerts & follow-up" />
            <div className="space-y-3">{alerts.length ? alerts.map((a) => <AlertItem key={a.id} a={a} role="doctor" />) : <p className="text-stone">No alerts.</p>}</div>
          </Card>

          <Card>
            <CardHead kicker="Clinical notes" title="Notes" />
            <form onSubmit={(e) => { e.preventDefault(); if (note.trim()) { dispatch({ type: "note", patientId: p.id, text: note.trim() }); setNote(""); } }} className="flex gap-2">
              <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note (demo)" />
              <button className="btn btn-primary" disabled={!note.trim()}>Add</button>
            </form>
            <ul className="mt-4 space-y-3">{p.notes.map((n) => <li key={n.id} className="rounded-xl bg-ivory p-3 text-[15px]"><div className="text-xs font-bold text-stone">{n.author} · {fmt(n.ts)}</div>{n.text}</li>)}</ul>
          </Card>

          <Card>
            <CardHead kicker="Trust" title="Audit trail" />
            <ul className="space-y-2 text-sm">{audit.map((a) => <li key={a.id} className="flex gap-2"><span className="w-28 shrink-0 font-semibold text-stone">{fmt(a.ts)}</span><span><b className="capitalize">{a.actor}</b> · {a.action}{a.detail ? ` · ${a.detail}` : ""}</span></li>)}</ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
