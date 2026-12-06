"use client";
import { Lock, Phone } from "lucide-react";
import { useStore } from "@/lib/store";
import { metrics } from "@/lib/metrics";
import { canView } from "@/lib/consent";
import { AlertItem } from "@/components/AlertItem";
import { Card, CardHead, PageHead, Pill, Stat, ago } from "@/components/ui";
import { classifyBP } from "@/lib/clinical/bp";
import { classifyGlucose } from "@/lib/clinical/glucose";

export default function CaregiverPage() {
  const { state, ready, dispatch } = useStore();
  if (!ready) return <div className="h-96 animate-pulse rounded-3xl bg-sage/60" />;
  // Demo caregiver: Sana, daughter of Nasreen. Dependants = patients who listed her.
  const dependants = state.patients.filter((p) => p.caregiver?.name === "Sana");
  return (
    <div>
      <PageHead kicker="Caregiver portal · Sana (daughter)" title="Peace of mind, without hovering"
        sub="You only see what each person has allowed. Alerts arrive when something is missed or urgent, not every reading." />
      {dependants.map((p) => {
        const m = metrics(p, state.now);
        const alertsOk = canView("caregiver", "alerts", p.consent);
        const readingsOk = canView("caregiver", "readings", p.consent);
        const alerts = state.alerts.filter((a) => a.patientId === p.id && a.audience.includes("caregiver"));
        const open = alerts.filter((a) => !a.acknowledged);
        return (
          <div key={p.id} className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
            <Card>
              <div className="flex items-center gap-4">
                <div className="grid h-14 w-14 place-items-center rounded-full bg-sage font-serif text-2xl">{p.name[0]}</div>
                <div className="flex-1">
                  <div className="font-serif text-2xl">{p.name}</div>
                  <div className="text-stone">{p.age} · {p.city} · {p.conditions.map((c) => (c === "diabetes" ? "Diabetes" : "Hypertension")).join(" + ")}</div>
                </div>
                {open.length ? <Pill tone={open.some((a) => a.severity === "urgent") ? "urgent" : "high"}>{open.length} need attention</Pill> : <Pill tone="ok">All on track</Pill>}
              </div>
              <a href="tel:+920000000000" className="btn btn-primary mt-5 w-full" onClick={() => dispatch({ type: "audit", event: { actor: "caregiver", patientId: p.id, action: "Caregiver tapped Call" } })}><Phone size={18} />Call {p.name.split(" ")[0]}</a>

              <div className="mt-6 border-t border-line pt-5">
                <div className="kicker mb-3">What {p.name.split(" ")[0]} shares with you</div>
                {readingsOk ? (
                  <div className="grid grid-cols-2 gap-5">
                    {m.lastBP && <Stat label="Last BP" value={`${m.lastBP.systolic}/${m.lastBP.diastolic}`} unit="mmHg" sub={`${classifyBP(m.lastBP.systolic, m.lastBP.diastolic).label} · ${ago(m.lastBP.ts, state.now)}`} />}
                    {m.lastG && <Stat label="Last sugar" value={m.lastG.mgdl} unit="mg/dL" sub={`${classifyGlucose(m.lastG.mgdl).label} · ${ago(m.lastG.ts, state.now)}`} />}
                    <Stat label="Medicines (7 d)" value={`${m.adherence ?? 0}%`} sub={`${m.taken}/${m.due} doses`} />
                    <Stat label="BP logged (7 d)" value={m.monitoringDays7} unit="of 7 days" />
                  </div>
                ) : (
                  <div className="flex items-center gap-3 rounded-xl bg-ivory p-4 text-stone"><Lock size={18} />Readings are private. {p.name.split(" ")[0]} shares alerts only.</div>
                )}
              </div>
            </Card>

            <Card>
              <CardHead kicker="Alert feed" title="What needs you" />
              {!alertsOk ? (
                <div className="flex items-center gap-3 rounded-xl bg-ivory p-4 text-stone"><Lock size={18} />{p.name.split(" ")[0]} has turned caregiver alerts off.</div>
              ) : (
                <div className="space-y-3">
                  {alerts.length ? alerts.map((a) => <AlertItem key={a.id} a={a} role="caregiver" actions={<a href="tel:+920000000000" className="btn btn-primary !py-1.5 text-sm"><Phone size={15} />Call</a>} />)
                    : <p className="text-stone">No alerts right now. Try the 60-second demo or advance the demo clock to see one arrive.</p>}
                </div>
              )}
            </Card>
          </div>
        );
      })}
    </div>
  );
}
