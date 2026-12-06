// Small approved knowledge base. In production this is a clinician-reviewed, versioned corpus used for retrieval.
export interface KBEntry { id: string; topic: string; tags: string[]; text: string; source: string }

export const KB: KBEntry[] = [
  { id: "bp-measure", topic: "How to measure BP at home", tags: ["measure", "how", "technique", "monitor", "naapna", "check"], text: "Sit for 5 minutes with back supported, feet flat, arm resting at heart level. No caffeine, smoking or exercise 30 minutes before. Take 2 readings 1 minute apart and log both or the average. Measure morning and evening as your plan says.", source: "ISH 2020 Global Hypertension Practice Guidelines" },
  { id: "bp-categories", topic: "BP categories", tags: ["normal", "range", "category", "target", "high", "kitna"], text: "ISH 2020 (office BP): normal <130/85; high-normal 130–139/85–89; grade 1 hypertension 140–159/90–99; grade 2 ≥160/≥100. Your personal target is set by your clinician.", source: "ISH 2020" },
  { id: "bp-lifestyle", topic: "Lifestyle for BP", tags: ["salt", "diet", "exercise", "lifestyle", "namak", "khana", "walk"], text: "Reduce salt, eat more vegetables and fruit, stay active (e.g. 30 minutes brisk walking most days), limit tobacco, keep a healthy weight, and take medicines as prescribed.", source: "ISH 2020; WHO hypertension fact sheet" },
  { id: "hypo", topic: "Low sugar (hypoglycaemia)", tags: ["low", "hypo", "shaky", "sweating", "kam", "sugar low"], text: "Below 70 mg/dL: take 15 g fast-acting carbohydrate (e.g. half a glass of juice or 3–4 glucose tablets), re-check after 15 minutes, repeat if still low, then eat a snack. Below 54 mg/dL is level 2 and needs urgent attention.", source: "ADA Standards of Care 2025" },
  { id: "tir", topic: "Time in range", tags: ["time in range", "tir", "cgm", "range"], text: "For most adults with diabetes using CGM: time in range 70–180 mg/dL above 70%, time below 70 mg/dL under 4%, below 54 mg/dL under 1%. Targets are individualised.", source: "International Consensus on Time in Range, Diabetes Care 2019" },
  { id: "a1c", topic: "HbA1c", tags: ["hba1c", "a1c", "3 month", "average"], text: "HbA1c reflects average glucose over about 3 months. A common goal for many adults is below 7%, but your doctor individualises it. GMI from CGM is an estimate and is not the same as a lab HbA1c.", source: "ADA Standards of Care 2025" },
  { id: "diabetes-diet", topic: "Food and diabetes", tags: ["diet", "food", "roti", "rice", "chawal", "khana", "eat", "meetha"], text: "Use the plate method: half vegetables, a quarter protein, a quarter whole-grain carbohydrate. Limit sugary drinks and sweets, prefer whole wheat roti over large portions of white rice, and keep regular meal times.", source: "ADA Standards of Care 2025 (nutrition therapy)" },
  { id: "foot", topic: "Foot care", tags: ["foot", "feet", "paon", "wound"], text: "Check feet daily for cuts, blisters or colour change; keep them clean and dry; wear well-fitting footwear; report any wound that does not heal. Have a foot examination at least yearly.", source: "ADA Standards of Care 2025" },
];

export function searchKB(q: string, k = 2): KBEntry[] {
  const words = q.toLowerCase();
  return KB.map((e) => ({ e, s: e.tags.reduce((s, t) => s + (words.includes(t) ? 2 : 0), 0) + (words.includes(e.topic.toLowerCase()) ? 3 : 0) }))
    .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, k).map((x) => x.e);
}
