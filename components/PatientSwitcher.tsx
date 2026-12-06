"use client";
import { useStore } from "@/lib/store";

export function PatientSwitcher({ label = "Demo patient" }: { label?: string }) {
  const { state, dispatch } = useStore();
  return (
    <label className="no-print flex items-center gap-2 text-sm font-bold text-stone">
      {label}
      <select className="input !w-auto !py-2 !text-[15px]" value={state.activePatientId} onChange={(e) => dispatch({ type: "setActive", patientId: e.target.value })}>
        {state.patients.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.conditions.map((c) => (c === "diabetes" ? "DM" : "HTN")).join("+")}</option>)}
      </select>
    </label>
  );
}
