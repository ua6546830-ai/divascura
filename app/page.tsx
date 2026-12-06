import Link from "next/link";
import { ArrowRight, Bot, Database, Droplet, HeartPulse, PlayCircle, ShieldCheck, Stethoscope, Users } from "lucide-react";
import { Converge } from "@/components/Logo";

export default function Home() {
  return (
    <div>
      <section className="grid items-center gap-10 py-6 lg:grid-cols-[1.1fr_1fr] lg:py-12">
        <div>
          <div className="kicker mb-4">HealthaCon 2026 · AI in Healthcare · concept MVP</div>
          <h1 className="font-serif text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">From isolated conversations to <em className="text-green not-italic">connected care.</em></h1>
          <p className="mt-6 max-w-xl text-lg text-ink/80">DiVascura brings diabetes and hypertension care together: one shared record, two care modules, three portals for patient, caregiver and doctor, and an AI agent that answers from the patient's own data.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/demo" className="btn btn-primary !px-6 !py-3.5 text-base"><PlayCircle size={20} />Play the 60-second demo</Link>
            <Link href="/patient" className="btn btn-ghost !px-6 !py-3.5 text-base">Open the patient portal <ArrowRight size={18} /></Link>
          </div>
        </div>
        <div className="card relative overflow-hidden p-6">
          <div className="mb-2 flex justify-between text-xs font-extrabold uppercase tracking-wider"><span className="text-goldtext">Glucose</span><span className="text-ink">One record</span></div>
          <Converge className="w-full" />
          <div className="mt-1 text-xs font-extrabold uppercase tracking-wider text-green">Blood pressure</div>
          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-5 text-center">
            {[["1", "shared record"], ["2", "care modules"], ["3", "connected portals"]].map(([n, l]) => (
              <div key={l}><div className="font-serif text-5xl">{n}</div><div className="text-sm font-bold text-stone">{l}</div></div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="kicker mb-3">Three portals, one truth</div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { href: "/patient", icon: HeartPulse, t: "Patient", d: "Log BP and sugar, get an instant rule-based classification, track medicines and visits, control who sees what." },
            { href: "/caregiver", icon: Users, t: "Caregiver", d: "Alerts only when something is missed or urgent, and only with the patient's consent. Call and acknowledge in one tap." },
            { href: "/doctor", icon: Stethoscope, t: "Doctor", d: "A worklist sorted by need, diabetes and BP trends with gaps highlighted, adherence, an AI pre-visit summary and an audit trail." },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="card group p-6 transition hover:-translate-y-0.5 hover:border-ink">
              <c.icon className="text-copper" size={28} />
              <h3 className="mt-4 font-serif text-3xl">{c.t}</h3>
              <p className="mt-2 text-ink/75">{c.d}</p>
              <span className="mt-4 inline-flex items-center gap-1 font-bold group-hover:gap-2">Open <ArrowRight size={16} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-5 lg:grid-cols-2">
        <div className="card p-6">
          <div className="kicker mb-2">Two modules, evolved</div>
          <div className="space-y-4">
            <div className="flex gap-4"><Droplet className="mt-1 shrink-0 text-goldtext" /><div><b>Diabetes Care</b> <span className="text-stone">· evolution of DiBot</span><p className="text-ink/75">Glucose in mg/dL or mmol/L, hypo rules, time in range, HbA1c history, medicines.</p></div></div>
            <div className="flex gap-4"><HeartPulse className="mt-1 shrink-0 text-green" /><div><b>Heart & Hypertension Care</b> <span className="text-stone">· evolution of Heartline</span><p className="text-ink/75">ISH 2020 classification, urgent-reading rule, weekly trend vs target, follow-up.</p></div></div>
          </div>
        </div>
        <div className="rounded-[18px] bg-ink p-6 text-paper">
          <div className="kicker mb-2 !text-gold">AI interprets · rules protect · clinicians decide</div>
          <div className="space-y-4">
            <div className="flex gap-4"><Bot className="mt-1 shrink-0 text-gold" /><p>An orchestrator calls specialist tools over the patient's record and an approved knowledge base, then answers in English, Urdu or Roman Urdu.</p></div>
            <div className="flex gap-4"><ShieldCheck className="mt-1 shrink-0 text-gold" /><p>Emergencies, thresholds, reminders and permissions run on fixed, tested rules. The AI never diagnoses, prescribes or changes a dose.</p></div>
            <div className="flex gap-4"><Database className="mt-1 shrink-0 text-gold" /><p>Every reading, alert and acknowledgement becomes a timestamped, auditable event, ready for outcome measurement.</p></div>
          </div>
          <Link href="/assistant" className="btn mt-6 bg-gold text-ink hover:bg-paper">Try the AI agent <ArrowRight size={17} /></Link>
        </div>
      </section>
    </div>
  );
}
