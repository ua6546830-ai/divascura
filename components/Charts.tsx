"use client";
import { Area, CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceLine, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis } from "recharts";
import type { BPReading, GlucoseReading } from "@/lib/types";

const D = 86400000;
const tick = (ts: number) => new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const tip = (ts: number) => new Date(ts).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Highlights gaps longer than `gapHours` so missed monitoring is visible. */
function gaps(ts: number[], now: number, gapHours: number) {
  const s = [...ts].sort((a, b) => a - b);
  const out: [number, number][] = [];
  for (let i = 1; i < s.length; i++) if (s[i] - s[i - 1] > gapHours * 3600000) out.push([s[i - 1], s[i]]);
  if (s.length && now - s[s.length - 1] > gapHours * 3600000) out.push([s[s.length - 1], now]);
  return out;
}

export function BPChart({ data, now, days = 14, target, gapHours = 14, height = 240 }: { data: BPReading[]; now: number; days?: number; target: { systolic: number; diastolic: number }; gapHours?: number; height?: number }) {
  const from = now - days * D;
  const rows = data.filter((r) => r.ts >= from).sort((a, b) => a.ts - b.ts).map((r) => ({ ts: r.ts, sys: r.systolic, dia: r.diastolic }));
  const g = gaps(rows.map((r) => r.ts), now, gapHours);
  return (
    <div style={{ height }} role="img" aria-label="Blood pressure trend chart">
      <ResponsiveContainer>
        <ComposedChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="#E4DFD2" vertical={false} />
          <XAxis dataKey="ts" type="number" domain={[from, now]} scale="time" tickFormatter={tick} tick={{ fontSize: 12, fill: "#77796F" }} tickCount={6} />
          <YAxis domain={[60, 200]} tick={{ fontSize: 12, fill: "#77796F" }} />
          {g.map(([a, b], i) => <ReferenceArea key={i} x1={a} x2={b} fill="#A76C4B" fillOpacity={0.12} ifOverflow="hidden" label={i === g.length - 1 ? { value: "gap", position: "insideTop", fill: "#A76C4B", fontSize: 11, fontWeight: 700 } : undefined} />)}
          <ReferenceLine y={target.systolic} stroke="#638477" strokeDasharray="4 4" label={{ value: `target ${target.systolic}`, position: "insideTopRight", fill: "#638477", fontSize: 11 }} />
          <ReferenceLine y={target.diastolic} stroke="#638477" strokeDasharray="4 4" />
          <Tooltip labelFormatter={(v) => tip(Number(v))} formatter={(v, n) => [`${v} mmHg`, n === "sys" ? "Systolic" : "Diastolic"]} />
          <Line dataKey="sys" stroke="#20352E" strokeWidth={2.5} dot={{ r: 2.5 }} isAnimationActive={false} />
          <Line dataKey="dia" stroke="#638477" strokeWidth={2.5} dot={{ r: 2.5 }} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GlucoseChart({ data, now, days = 14, gapHours = 14, height = 240 }: { data: GlucoseReading[]; now: number; days?: number; gapHours?: number; height?: number }) {
  const from = now - days * D;
  const rows = data.filter((r) => r.ts >= from).sort((a, b) => a.ts - b.ts).map((r) => ({ ts: r.ts, g: r.mgdl }));
  const g = gaps(rows.map((r) => r.ts), now, gapHours);
  return (
    <div style={{ height }} role="img" aria-label="Blood glucose trend chart">
      <ResponsiveContainer>
        <ComposedChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="#E4DFD2" vertical={false} />
          <XAxis dataKey="ts" type="number" domain={[from, now]} scale="time" tickFormatter={tick} tick={{ fontSize: 12, fill: "#77796F" }} tickCount={6} />
          <YAxis domain={[40, 320]} tick={{ fontSize: 12, fill: "#77796F" }} />
          <ReferenceArea y1={70} y2={180} fill="#638477" fillOpacity={0.1} label={{ value: "70–180", position: "insideTopLeft", fill: "#638477", fontSize: 11 }} />
          {g.map(([a, b], i) => <ReferenceArea key={i} x1={a} x2={b} fill="#A76C4B" fillOpacity={0.12} ifOverflow="hidden" />)}
          <ReferenceLine y={70} stroke="#A23B2A" strokeDasharray="3 3" />
          <Tooltip labelFormatter={(v) => tip(Number(v))} formatter={(v) => [`${v} mg/dL`, "Glucose"]} />
          <Area dataKey="g" stroke="none" fill="#D5B76A" fillOpacity={0.12} isAnimationActive={false} tooltipType="none" />
          <Line dataKey="g" stroke="#8C7230" strokeWidth={2.5} dot={false} isAnimationActive={false} />
          <Scatter dataKey="g" fill="#8C7230" isAnimationActive={false} tooltipType="none" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
