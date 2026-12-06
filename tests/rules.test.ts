import { describe, expect, it } from "vitest";
import { evaluatePatient, mergeAlerts } from "@/lib/rules";
import { seedState } from "@/lib/seed";
import { localAgent, routeIntent } from "@/lib/agent/local";
import { buildSnapshot } from "@/lib/agent/snapshot";
import { asksMedChange, detectLang, redFlag } from "@/lib/agent/safety";
import type { Patient } from "@/lib/types";

const NOW = Date.UTC(2026, 11, 6, 9, 0);
const H = 3600_000;
const base = () => structuredClone(seedState(NOW).patients.find((p) => p.id === "nasreen")!) as Patient;

describe("rules engine", () => {
  it("flags urgent BP and routes to caregiver and doctor with consent", () => {
    const p = base();
    p.bp.push({ id: "x", ts: NOW, systolic: 185, diastolic: 100, source: "manual" });
    const a = evaluatePatient(p, NOW).find((x) => x.kind === "urgent-bp")!;
    expect(a.severity).toBe("urgent");
    expect(a.audience).toEqual(["patient", "caregiver", "doctor"]);
  });
  it("respects consent: no caregiver when alerts are off", () => {
    const p = base(); p.consent.caregiverAlerts = false;
    p.bp.push({ id: "x", ts: NOW, systolic: 185, diastolic: 100, source: "manual" });
    expect(evaluatePatient(p, NOW).find((x) => x.kind === "urgent-bp")!.audience).not.toContain("caregiver");
  });
  it("detects missed monitoring after plan + grace", () => {
    const p = base();
    const last = Math.max(...p.bp.map((r) => r.ts));
    expect(evaluatePatient(p, last + 13 * H).some((a) => a.kind === "missed-bp")).toBe(false);
    expect(evaluatePatient(p, last + 15 * H).some((a) => a.kind === "missed-bp")).toBe(true);
  });
  it("detects hypoglycaemia", () => {
    const p = base(); p.glucose.push({ id: "g", ts: NOW, mgdl: 50, context: "random", source: "manual" });
    expect(evaluatePatient(p, NOW).some((a) => a.kind === "severe-hypo")).toBe(true);
  });
  it("is deterministic and merge keeps acknowledgements", () => {
    const p = base();
    const a1 = evaluatePatient(p, NOW + 20 * H), a2 = evaluatePatient(p, NOW + 20 * H);
    expect(a1).toEqual(a2);
    const acked = a1.map((a) => ({ ...a, acknowledged: { by: "caregiver" as const, ts: NOW } }));
    expect(mergeAlerts(acked, a2).every((a) => a.acknowledged)).toBe(true);
  });
});

describe("agent safety (runs before AI)", () => {
  it.each(["I have chest pain", "seene mein dard ho raha hai", "مجھے سینے میں درد ہے", "my mother fainted"])("red flag: %s", (q) => expect(redFlag(q)).toBe(true));
  it("does not flag normal questions", () => expect(redFlag("How is my BP this week?")).toBe(false));
  it("defers medication changes", () => { expect(asksMedChange("Can I stop my medicine?")).toBe(true); expect(asksMedChange("dawa band kar doon?")).toBe(true); });
  it("detects language", () => { expect(detectLang("میری شوگر")).toBe("ur"); expect(detectLang("meri sugar kaisi hai")).toBe("roman"); expect(detectLang("How is my sugar?")).toBe("en"); });
  it("routes intents", () => { expect(routeIntent("How is my BP this week?")).toBe("bp"); expect(routeIntent("Meri sugar kaisi hai?")).toBe("glucose"); expect(routeIntent("I missed my dose")).toBe("adherence"); });
  it("offline agent answers from the record and returns emergency text for red flags", () => {
    const s = seedState(NOW); const p = s.patients[0];
    const snap = buildSnapshot(p, s.alerts, s.now);
    expect(localAgent("How is my BP this week?", snap).answer).toMatch(/mmHg/);
    expect(localAgent("I have chest pain", snap).safety).toBe("emergency");
    expect(localAgent("tell me about quantum physics", snap).answer).toMatch(/won't guess/);
  });
});
