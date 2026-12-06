import { describe, expect, it } from "vitest";
import { classifyBP, validateBP } from "@/lib/clinical/bp";
import { classifyGlucose, gmi, timeInRange, toMgdl, toMmol, validateGlucose } from "@/lib/clinical/glucose";

describe("BP classification (ISH 2020)", () => {
  it.each([
    [118, 76, "normal"], [132, 80, "high-normal"], [128, 86, "high-normal"], [142, 88, "grade-1"],
    [150, 95, "grade-1"], [165, 98, "grade-2"], [150, 102, "grade-2"], [180, 100, "urgent"], [170, 110, "urgent"], [85, 55, "low"],
  ])("%i/%i → %s", (s, d, cat) => expect(classifyBP(s, d).category).toBe(cat));
  it("urgent advice points to emergency care", () => expect(classifyBP(184, 112).advice).toMatch(/1122/));
  it("rejects impossible readings", () => {
    expect(validateBP(120, 130)).not.toHaveLength(0);
    expect(validateBP(300, 80)).not.toHaveLength(0);
    expect(validateBP(120, 80, 70)).toHaveLength(0);
  });
});

describe("Glucose", () => {
  it.each([[50, "very-low"], [65, "low"], [70, "in-range"], [180, "in-range"], [200, "high"], [320, "very-high"]])("%i → %s", (v, b) => expect(classifyGlucose(v).band).toBe(b));
  it("converts units", () => { expect(toMmol(180)).toBe(10); expect(toMgdl(5.5)).toBe(99); });
  it("time in range sums sensibly", () => {
    const t = timeInRange([60, 100, 150, 200, 260]);
    expect(t).toMatchObject({ low: 20, inRange: 40, high: 20, veryHigh: 20, n: 5 });
  });
  it("GMI formula", () => expect(gmi([154])).toBe(7));
  it("validates range", () => { expect(validateGlucose(10)).toBeTruthy(); expect(validateGlucose(120)).toBeNull(); });
});
