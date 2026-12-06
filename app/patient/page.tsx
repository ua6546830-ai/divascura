"use client";
import Link from "next/link";
import { Bot, CalendarCheck, Check, FileText, Pill as PillIcon } from "lucide-react";
import { useStore } from "@/lib/store";
import { metrics } from "@/lib/metrics";
import { classifyBP } from "@/lib/clinical/bp";
import { classifyGlucose, toMmol } from "@/lib/clinical/glucose";
import { t } from "@/lib/i18n";
import { BPChart, GlucoseChart } from "@/components/Charts";
import { LogReading } from "@/components/LogReading";
import { AlertItem } from "@/components/AlertItem";
import { Card, CardHead, PageHead, Stat, Toggle, ago, fmt } from "@/components/ui";
import { PatientSwitcher } from "@/components/PatientSwitcher";

export default function PatientPage() {
  const { state, patient: p, dispatch, lang, ready } = useStore();
  if (!ready) return <Skeleton />;
  const m = metrics(p, state.now);
  const hour = new Date(state.now).getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const alerts = state.alerts.filter((a) => a.patientId === p.id && a.audience.includes("patient"));
  const todayDoses = p.doses.filter((d) => new Date(d.scheduledTs).toDateString() === new Date(state.now).toDateString()).sort((a, b) => a.scheduledTs - b.scheduledTs);
  const nextAppt = p.appointments.filter((a) => a.status === "scheduled").sort((a, b) => a.ts - b.ts)[0];
  const hasBP = p.conditions.includes("hypertension"), hasDM = p.conditions.includes("diabetes");

  return (
    <div>
      <PageHead kicker={`${t("patient", lang)} portal · ${p.conditions.map((c) => (c === "diabetes" ? "Diabetes" : "Heart & BP")).join(" + ")}`}
        title={`${greet}, ${p.name.split(" ")[0]}`}
        sub="Your sugar, blood pressure, medicines and visits in one record, shared only with the people you choose."
        right={<PatientSwitcher />} />

      {/* key numbers */}
      <div className="card mb-6 grid grid-cols-2 gap-6 p-6 lg:grid-cols-5">
        {hasBP && <Stat label="Last BP" value={m.lastBP ? `${m.lastBP.systolic}/${m.lastBP.diastolic}` : "—"} unit="mmHg" sub={m.lastBP ? classifyBP(m.lastBP.systolic, m.lastBP.diastolic).label : undefined} tone={m.lastBP ? classifyBP(m.lastBP.systolic, m.lastBP.diastolic).tone : undefined} />}
        {hasBP && <Stat label="7-day average" value={m.bp7mean ? `${m.bp7mean.systolic}/${m.bp7mean.diastolic}` : "—"} unit="mmHg" sub={m.bpPrevMean ? `prev. week ${m.bpPrevMean.systolic}/${m.bpPrevMean.diastolic}` : undefined} />}
        {hasDM && <Stat label="Last glucose" value={m.lastG?.mgdl ?? "—"} unit="mg/dL" sub={m.lastG ? `${classifyGlucose(m.lastG.mgdl).label} · ${toMmol(m.lastG.mgdl)} mmol/L` : undefined} tone={m.lastG ? classifyGlucose(m.lastG.mgdl).tone : undefined} />}
        {hasDM && <Stat label="In range (14 d)" value={`${m.tir.inRange}%`} sub={`70–180 mg/dL · ${m.lows14} lows`} />}
        <Stat label="Medicines (7 d)" value={m.adherence !== null ? `${m.adherence}%` : "—"} sub={`${m.taken} of ${m.due} doses taken`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <div className="space-y-6">
          <Card><CardHead kicker={t("today", lang)} title={t("logReading", lang)} /><LogReading /></Card>

          <Card>
            <CardHead kicker={t("today", lang)} title={t("medicines", lang)} right={<PillIcon className="text-copper" />} />
            <ul className="divide-y divide-line">
              {todayDoses.map((d) => {
                const med = p.meds.find((x) => x.id === d.medId)!;
                return (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <div className="font-bold">{med.name} <span className="font-semibold text-stone">{med.dose}</span></div>
                      <div className="text-sm text-stone">{fmt(d.scheduledTs, { hour: "2-digit", minute: "2-digit" })} · {med.condition === "diabetes" ? "Diabetes" : "Blood pressure"}</div>
                    </div>
                    {d.status === "taken"
                      ? <button className="chip bg-sage text-deep !py-1.5" onClick={() => dispatch({ type: "dose", patientId: p.id, doseId: d.id, taken: false })}><Check size={14} />{t("taken", lang)}</button>
                      : <button className="btn btn-ghost !py-1.5 text-sm" onClick={() => dispatch({ type: "dose", patientId: p.id, doseId: d.id, taken: true })}>{t("markTaken", lang)}</button>}
                  </li>
                );
              })}
              {!todayDoses.length && <li className="py-3 text-stone">No doses scheduled today.</li>}
            </ul>
            <p className="mt-3 text-xs font-semibold text-stone">Therapy-agnostic: DiVascura tracks whatever your doctor prescribes. It never recommends a brand.</p>
          </Card>

          <Card>
            <CardHead kicker="Your alerts" title={t("alerts", lang)} />
            <div className="space-y-3">
              {alerts.length ? alerts.slice(0, 5).map((a) => <AlertItem key={a.id} a={a} role="patient" />) : <p className="text-stone">No alerts. You're on track.</p>}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {hasBP && <Card><CardHead kicker="Heart & hypertension · 14 days" title="Blood pressure trend" /><BPChart data={p.bp} now={state.now} target={p.bpTarget} gapHours={p.plan.bpEveryHours + 2} />
            <p className="mt-2 text-sm text-stone">{m.aboveTarget7} of {m.n7} readings this week at or above your target &lt;{p.bpTarget.systolic}/{p.bpTarget.diastolic}. Shaded copper = monitoring gap.</p></Card>}
          {hasDM && <Card><CardHead kicker="Diabetes · 14 days" title="Blood sugar trend" /><GlucoseChart data={p.glucose} now={state.now} gapHours={p.plan.glucoseEveryHours + 2} />
            <p className="mt-2 text-sm text-stone">Last HbA1c {m.a1c ? `${m.a1c.value}% (${ago(m.a1c.ts, state.now)})` : "not recorded"}{m.gmi ? ` · estimated GMI ${m.gmi}% from readings (not a lab test)` : ""}.</p></Card>}

          <Card>
            <CardHead kicker="You decide" title={t("sharing", lang)} />
            <div className="divide-y divide-line">
              <Toggle checked={p.consent.shareWithDoctor} onChange={(v) => dispatch({ type: "consent", patientId: p.id, key: "shareWithDoctor", value: v })} label="Share my record with my doctor" desc="Readings, medicines, alerts and AI summaries." />
              {p.caregiver && <>
                <Toggle checked={p.consent.caregiverAlerts} onChange={(v) => dispatch({ type: "consent", patientId: p.id, key: "caregiverAlerts", value: v })} label={`Alert ${p.caregiver.name} (${p.caregiver.relation.toLowerCase()})`} desc="Missed readings, doses, visits and urgent readings." />
                <Toggle checked={p.consent.caregiverSeesReadings} onChange={(v) => dispatch({ type: "consent", patientId: p.id, key: "caregiverSeesReadings", value: v })} label={`Let ${p.caregiver.name} see my readings`} desc="Off = alerts only, no numbers." />
              </>}
            </div>
            <p className="mt-2 text-xs font-semibold text-stone">Every change is written to the audit trail.</p>
          </Card>

          <Card>
            <CardHead kicker="Next" title={t("appointments", lang)} right={<CalendarCheck className="text-copper" />} />
            {nextAppt ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><div className="font-bold">{nextAppt.purpose}</div><div className="text-stone">{nextAppt.with} · {fmt(nextAppt.ts)}</div></div>
                <button className="btn btn-ghost !py-1.5 text-sm" onClick={() => dispatch({ type: "appointment", patientId: p.id, apptId: nextAppt.id, status: "attended" })}>Mark attended</button>
              </div>
            ) : <p className="text-stone">No upcoming appointment.</p>}
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/patient/report" className="btn btn-ghost"><FileText size={17} />{t("report", lang)} for my doctor</Link>
              <Link href="/assistant" className="btn btn-primary"><Bot size={17} />Ask the AI assistant</Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Skeleton() { return <div className="h-96 animate-pulse rounded-3xl bg-sage/60" />; }
