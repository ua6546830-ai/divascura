"use client";
import Link from "next/link";
import { ChevronRight, Lock } from "lucide-react";
import { useStore } from "@/lib/store";
import { metrics } from "@/lib/metrics";
import { priority } from "@/lib/rules";
import { PageHead, Pill } from "@/components/ui";

export default function DoctorList() {
  const { state, ready, dispatch } = useStore();
  if (!ready) return <div className="h-96 animate-pulse rounded-3xl bg-sage/60" />;
  const rows = state.patients.map((p) => {
    const alerts = state.alerts.filter((a) => a.patientId === p.id && a.audience.includes("doctor"));
    return { p, m: metrics(p, state.now), alerts, score: p.consent.shareWithDoctor ? priority(alerts) : -1 };
  }).sort((a, b) => b.score - a.score);

  return (
    <div>
      <PageHead kicker="Doctor portal · worklist" title="Who needs you first" sub="Patients sorted by unacknowledged alerts from the rules engine. Diabetes and BP in one view." />
      <div className="card overflow-hidden">
        <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] gap-4 border-b border-line bg-ivory px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-stone md:grid">
          <span>Patient</span><span>BP 7-day avg</span><span>Glucose in range</span><span>Adherence</span><span>Open alerts</span><span />
        </div>
        {rows.map(({ p, m, alerts }) => {
          const open = alerts.filter((a) => !a.acknowledged);
          const shared = p.consent.shareWithDoctor;
          return (
            <Link key={p.id} href={shared ? `/doctor/${p.id}` : "#"} onClick={() => shared && dispatch({ type: "setActive", patientId: p.id })}
              className={`grid grid-cols-2 items-center gap-4 border-b border-line px-6 py-5 transition last:border-0 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] ${shared ? "hover:bg-sage/50" : "cursor-not-allowed opacity-60"}`}>
              <div className="col-span-2 md:col-span-1">
                <div className="font-bold text-lg">{p.name}</div>
                <div className="text-sm text-stone">{p.age}{p.sex} · {p.city} · {p.conditions.map((c) => (c === "diabetes" ? "T2 diabetes" : "Hypertension")).join(" + ")}</div>
              </div>
              {shared ? <>
                <div><span className="md:hidden text-xs font-bold text-stone">BP </span><span className="font-bold">{m.bp7mean ? `${m.bp7mean.systolic}/${m.bp7mean.diastolic}` : "—"}</span></div>
                <div><span className="md:hidden text-xs font-bold text-stone">TIR </span><span className="font-bold">{p.conditions.includes("diabetes") ? `${m.tir.inRange}%` : "—"}</span></div>
                <div><span className="md:hidden text-xs font-bold text-stone">Adh. </span><span className="font-bold">{m.adherence ?? "—"}%</span></div>
                <div className="flex flex-wrap gap-1">
                  {open.length ? <Pill tone={open.some((a) => a.severity === "urgent") ? "urgent" : "high"}>{open.length} open</Pill> : <Pill tone="ok">none</Pill>}
                </div>
                <ChevronRight className="hidden text-stone md:block" />
              </> : <div className="col-span-2 flex items-center gap-2 text-sm text-stone md:col-span-5"><Lock size={15} />Patient has not shared their record</div>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
