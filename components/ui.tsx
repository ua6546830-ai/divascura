"use client";
import type { ReactNode } from "react";

export type Tone = "ok" | "watch" | "high" | "urgent" | "info";

const toneCls: Record<Tone, string> = {
  ok: "bg-sage text-deep",
  watch: "bg-[#F4EBD3] text-goldtext",
  high: "bg-[#F3E2D6] text-copper",
  urgent: "bg-dangerbg text-danger",
  info: "bg-[#E8ECEF] text-[#3F5560]",
};

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`chip ${toneCls[tone]}`}>{children}</span>;
}

export function Status({ kind }: { kind: "built" | "simulated" | "proposed" }) {
  const m = { built: ["Working in MVP", "ok"], simulated: ["Simulated data", "watch"], proposed: ["Proposed", "info"] } as const;
  return <Pill tone={m[kind][1]}>{m[kind][0]}</Pill>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`card p-5 sm:p-6 ${className}`}>{children}</section>;
}

export function CardHead({ kicker, title, right }: { kicker?: string; title: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        {kicker && <div className="kicker mb-1">{kicker}</div>}
        <h2 className="font-serif text-2xl leading-tight">{title}</h2>
      </div>
      {right}
    </div>
  );
}

export function Stat({ label, value, unit, sub, tone }: { label: string; value: ReactNode; unit?: string; sub?: ReactNode; tone?: Tone }) {
  return (
    <div className="min-w-0">
      <div className="text-[13px] font-bold text-stone">{label}</div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="font-serif text-4xl leading-none">{value}</span>
        {unit && <span className="text-sm font-bold text-stone">{unit}</span>}
      </div>
      {sub && <div className="mt-1.5">{tone ? <Pill tone={tone}>{sub}</Pill> : <span className="text-sm text-stone">{sub}</span>}</div>}
    </div>
  );
}

export function PageHead({ kicker, title, sub, right }: { kicker: string; title: string; sub?: string; right?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="kicker mb-2">{kicker}</div>
        <h1 className="font-serif text-4xl leading-[1.05] sm:text-5xl">{title}</h1>
        {sub && <p className="mt-2 max-w-2xl text-[17px] text-stone">{sub}</p>}
      </div>
      {right}
    </header>
  );
}

export function Toggle({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span>
        <span className="block font-bold">{label}</span>
        {desc && <span className="block text-sm text-stone">{desc}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
        className={`relative mt-1 h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-green" : "bg-line"}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`} />
      </button>
    </label>
  );
}

export const fmt = (ts: number, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) =>
  new Date(ts).toLocaleString("en-GB", o);

export function ago(ts: number, now: number) {
  const m = Math.round((now - ts) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 36) return `${h} h ago`;
  return `${Math.round(h / 24)} days ago`;
}
