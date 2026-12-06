// Live agent: Claude with tools over the patient's record. Server-only.
import Anthropic from "@anthropic-ai/sdk";
import type { BetaMessageParam, BetaTool, BetaToolResultBlockParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { searchKB } from "./knowledge";
import type { AgentReply, TraceStep } from "./local";
import type { Lang } from "./safety";
import type { Snapshot } from "./snapshot";

export const MODEL = "claude-opus-5-5";

const SYSTEM = `You are the DiVascura care assistant: one assistant for a patient's diabetes AND hypertension care, working inside a demo of a connected care platform (simulated data).
Use the tools to read the patient's own record and the approved knowledge base before answering anything about their health. Ground every number in a tool result.
Boundaries (never break these):
- Do not diagnose, prescribe, or advise starting, stopping, skipping, doubling or changing any medicine or dose. Say the doctor decides and offer to add the question to the doctor's review list.
- Emergencies are handled by fixed rules before you are called. If you still see danger signs, tell the person to call 1122 or go to the nearest emergency department.
- Only use general guidance from search_approved_knowledge; if nothing fits, say you don't have an approved answer rather than guessing.
- Targets are individualised by the clinician; present guideline ranges as reference only.
Style: warm, plain, short (max ~120 words), no markdown headings. Reply in the user's language: English, Urdu script, or Roman Urdu, matching how they wrote.`;

const CLINICIAN = `You prepare a concise pre-visit summary for a clinician from a patient's DiVascura record (simulated demo data). Use the tools to read BP, glucose, adherence, alerts and appointments; report only numbers from tool results.
Format: 4-6 short bullet lines starting with "• ": BP (mean vs previous week, readings above target), glucose (in-range %, lows, HbA1c/GMI clearly labelled), adherence, monitoring gaps/open alerts, and "For review:" items phrased as questions for the clinician. Do not recommend specific drugs or doses. Max 110 words. English.`;

const TOOLS: BetaTool[] = [
  { name: "get_bp_summary", description: "Patient's latest BP, 7-day mean vs previous week, readings above clinician target.", input_schema: { type: "object", properties: {}, additionalProperties: false }, strict: true },
  { name: "get_glucose_summary", description: "Patient's latest glucose, 14-day range bands (70–180 mg/dL), lows, mean, GMI estimate, and lab HbA1c history.", input_schema: { type: "object", properties: {}, additionalProperties: false }, strict: true },
  { name: "get_medications_and_adherence", description: "Prescribed medicines with times, and doses taken vs due in the last 7 days.", input_schema: { type: "object", properties: {}, additionalProperties: false }, strict: true },
  { name: "get_alerts_and_appointments", description: "Open alerts raised by the rules engine and the next appointment.", input_schema: { type: "object", properties: {}, additionalProperties: false }, strict: true },
  { name: "search_approved_knowledge", description: "Search the clinician-approved knowledge base (BP measurement, BP ranges, lifestyle, hypoglycaemia, time in range, HbA1c, diet, foot care). Returns text with its source.", input_schema: { type: "object", properties: { query: { type: "string" } }, required: ["query"], additionalProperties: false }, strict: true },
];

const AGENT_FOR: Record<string, string> = {
  get_bp_summary: "Hypertension Care", get_glucose_summary: "Diabetes Care", get_medications_and_adherence: "Medication Adherence",
  get_alerts_and_appointments: "Care Coordination", search_approved_knowledge: "Clinical Knowledge Retrieval",
};

function runTool(name: string, input: Record<string, unknown>, snap: Snapshot, sources: Set<string>) {
  switch (name) {
    case "get_bp_summary": return { target: snap.bpTarget, ...snap.bp } ;
    case "get_glucose_summary": return { ...snap.glucose, hba1c: snap.hba1c };
    case "get_medications_and_adherence": return { meds: snap.meds, adherence7: snap.adherence7 };
    case "get_alerts_and_appointments": return { openAlerts: snap.openAlerts, nextAppointment: snap.nextAppointment };
    case "search_approved_knowledge": {
      const hits = searchKB(String(input.query ?? ""), 3);
      hits.forEach((h) => sources.add(h.source));
      return hits.length ? hits.map((h) => ({ topic: h.topic, text: h.text, source: h.source })) : { result: "No approved entry found." };
    }
    default: return { error: "unknown tool" };
  }
}

export async function liveAgent(question: string, snap: Snapshot, history: { role: "user" | "assistant"; content: string }[], lang: Lang, audience: "patient" | "clinician" = "patient"): Promise<AgentReply> {
  const client = new Anthropic();
  const trace: TraceStep[] = [
    { agent: "Safety layer", note: "Red-flag and medication-change check (rules, no AI)" },
    { agent: "Orchestrator", note: `Claude (${MODEL}) with ${TOOLS.length} record tools` },
  ];
  const sources = new Set<string>(["Your DiVascura record"]);
  const messages: BetaMessageParam[] = [
    ...history.slice(-6).map((h) => ({ role: h.role, content: h.content })),
    { role: "user", content: `Patient: ${snap.name}, ${snap.age}, conditions: ${snap.conditions.join(" + ")}.\n\nQuestion: ${question}` },
  ];

  for (let i = 0; i < 6; i++) {
    const res = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      system: audience === "clinician" ? CLINICIAN : SYSTEM,
      tools: TOOLS,
      messages,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    if (res.stop_reason === "refusal") break;
    if (res.stop_reason === "tool_use") {
      messages.push({ role: "assistant", content: res.content });
      const results: BetaToolResultBlockParam[] = [];
      for (const b of res.content) {
        if (b.type !== "tool_use") continue;
        const out = runTool(b.name, (b.input ?? {}) as Record<string, unknown>, snap, sources);
        trace.push({ agent: AGENT_FOR[b.name] ?? "Agent", tool: b.name, note: b.name === "search_approved_knowledge" ? `query: ${String((b.input as { query?: string }).query ?? "")}` : "read patient record" });
        results.push({ type: "tool_result", tool_use_id: b.id, content: JSON.stringify(out) });
      }
      messages.push({ role: "user", content: results });
      continue;
    }
    const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
    return { answer: text || "Sorry, I couldn't produce an answer.", trace, sources: [...sources], mode: "live", lang };
  }
  throw new Error("agent did not finish");
}
