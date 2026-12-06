"use client";
import { AlertTriangle, BellRing, CalendarX, Check, Droplet, HeartPulse, Pill as PillIcon, TrendingUp } from "lucide-react";
import type { Alert, Role } from "@/lib/types";
import { ago } from "./ui";
import { useStore } from "@/lib/store";

const ICON: Record<Alert["kind"], typeof BellRing> = {
  "urgent-bp": AlertTriangle, hypo: Droplet, "severe-hypo": AlertTriangle, "very-high-glucose": Droplet,
  "missed-bp": HeartPulse, "missed-glucose": Droplet, "missed-dose": PillIcon, "missed-appointment": CalendarX, "sustained-high-bp": TrendingUp,
};

export function AlertItem({ a, role, showPatient, actions }: { a: Alert; role: Role; showPatient?: string; actions?: React.ReactNode }) {
  const { state, dispatch } = useStore();
  const Icon = ICON[a.kind];
  const sev = a.severity === "urgent" ? "border-danger/40 bg-dangerbg" : a.severity === "attention" ? "border-copper/30 bg-[#FBF3EC]" : "border-line bg-paper";
  return (
    <div className={`flex gap-3 rounded-2xl border p-4 ${sev} ${a.acknowledged ? "opacity-60" : ""}`}>
      <div className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full ${a.severity === "urgent" ? "bg-danger text-white" : "bg-white text-copper"}`}><Icon size={20} /></div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2">
          <span className="font-bold">{a.title}</span>
          {showPatient && <span className="text-sm font-semibold text-stone">· {showPatient}</span>}
        </div>
        <div className="text-[15px] text-ink/80">{a.detail}</div>
        <div className="mt-1 text-xs font-semibold text-stone">
          {ago(a.ts, state.now)} · rules engine · to {a.audience.join(", ")}
          {a.acknowledged && <> · <Check size={12} className="inline" /> acknowledged by {a.acknowledged.by}{a.acknowledged.note ? ` (${a.acknowledged.note})` : ""}</>}
        </div>
        {!a.acknowledged && (
          <div className="mt-3 flex flex-wrap gap-2">
            {actions}
            <button className="btn btn-ghost !py-1.5 text-sm" onClick={() => dispatch({ type: "ack", alertId: a.id, by: role })}><Check size={15} />Acknowledge</button>
          </div>
        )}
      </div>
    </div>
  );
}
