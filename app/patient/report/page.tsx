"use client";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { useStore } from "@/lib/store";
import { metrics } from "@/lib/metrics";
import { BPChart, GlucoseChart } from "@/components/Charts";
import { fmt } from "@/components/ui";
import { Wordmark } from "@/components/Logo";

export default function Report() {
  const { state, patient: p, ready } = useStore();
  if (!ready) return null;
  const m = metrics(p, state.now);
  const rows: [string, string][] = [
    ...(p.conditions.includes("hypertension") ? [
      ["BP 7-day mean", m.bp7mean ? `${m.bp7mean.systolic}/${m.bp7mean.diastolic} mmHg` : "—"],
      ["BP previous week", m.bpPrevMean ? `${m.bpPrevMean.systolic}/${m.bpPrevMean.diastolic} mmHg` : "—"],
      ["Readings ≥ target (7 d)", `${m.aboveTarget7} of ${m.n7} (target <${p.bpTarget.systolic}/${p.bpTarget.diastolic})`],
    ] as [string, string][] : []),
    ...(p.conditions.includes("diabetes") ? [
      ["Glucose 70–180 mg/dL (14 d)", `${m.tir.inRange}% of ${m.tir.n} readings`],
      ["Below 70 mg/dL (14 d)", `${m.lows14} readings`],
      ["Lab HbA1c", m.a1c ? `${m.a1c.value}% (${fmt(m.a1c.ts, { day: "numeric", month: "short", year: "numeric" })})` : "—"],
      ["GMI estimate (not lab)", m.gmi ? `${m.gmi}%` : "—"],
    ] as [string, string][] : []),
    ["Medicine adherence (7 d)", `${m.taken}/${m.due} doses (${m.adherence ?? 0}%)`],
  ];
  return (
    <div className="mx-auto max-w-4xl">
      <div className="no-print mb-4 flex justify-between">
        <Link href="/patient" className="inline-flex items-center gap-1 text-sm font-bold text-stone"><ArrowLeft size={16} />Back</Link>
        <button className="btn btn-primary" onClick={() => window.print()}><Printer size={17} />Print / save PDF</button>
      </div>
      <div className="card p-8">
        <div className="flex items-start justify-between border-b border-line pb-4">
          <Wordmark />
          <div className="text-right text-sm text-stone">Health summary for clinical review<br />Generated {fmt(state.now)}<br /><b>SIMULATED DEMO DATA</b></div>
        </div>
        <h1 className="mt-5 font-serif text-4xl">{p.name}</h1>
        <p className="text-stone">{p.age} · {p.sex === "F" ? "Female" : "Male"} · {p.city} · {p.conditions.map((c) => (c === "diabetes" ? "Type 2 diabetes" : "Hypertension")).join(" + ")}</p>
        <table className="mt-6 w-full text-[15px]"><tbody>{rows.map(([k, v]) => <tr key={k} className="border-b border-line"><td className="py-2 font-bold">{k}</td><td className="py-2">{v}</td></tr>)}</tbody></table>
        <h2 className="mt-6 font-serif text-2xl">Current medicines</h2>
        <ul className="mt-1 list-disc pl-5">{p.meds.map((x) => <li key={x.id}>{x.name} {x.dose} at {x.times.join(", ")}</li>)}</ul>
        {p.conditions.includes("hypertension") && <><h2 className="mt-6 font-serif text-2xl">Home BP, 14 days</h2><BPChart data={p.bp} now={state.now} target={p.bpTarget} height={220} /></>}
        {p.conditions.includes("diabetes") && <><h2 className="mt-6 font-serif text-2xl">Glucose, 14 days</h2><GlucoseChart data={p.glucose} now={state.now} height={220} /></>}
        <p className="mt-6 border-t border-line pt-3 text-xs text-stone">Patient-generated data from DiVascura (concept MVP). Classification bands: ISH 2020 (BP), ADA Standards of Care 2025 and International Consensus on Time in Range 2019 (glucose). Not a diagnostic document.</p>
      </div>
    </div>
  );
}
