import { liveAgent } from "@/lib/agent/live";
import { clinicianSummary, localAgent } from "@/lib/agent/local";
import { asksMedChange, detectLang, redFlag } from "@/lib/agent/safety";
import type { Snapshot } from "@/lib/agent/snapshot";

export const maxDuration = 60;

export async function POST(req: Request) {
  let body: { question?: string; snapshot?: Snapshot; history?: { role: "user" | "assistant"; content: string }[]; audience?: "patient" | "clinician" };
  try { body = await req.json(); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
  const q = (body.question ?? "").toString().slice(0, 1000).trim();
  if (!q || !body.snapshot) return Response.json({ error: "question and snapshot required" }, { status: 400 });

  // Safety rules always run first and never depend on the model.
  const audience = body.audience === "clinician" ? "clinician" : "patient";
  if ((audience === "patient" && (redFlag(q) || asksMedChange(q))) || !process.env.ANTHROPIC_API_KEY) {
    return Response.json(audience === "clinician" ? clinicianSummary(body.snapshot) : localAgent(q, body.snapshot));
  }
  try {
    const history = (body.history ?? []).filter((h) => h && (h.role === "user" || h.role === "assistant") && typeof h.content === "string").map((h) => ({ role: h.role, content: h.content.slice(0, 2000) }));
    return Response.json(await liveAgent(q, body.snapshot, history, detectLang(q), audience));
  } catch (e) {
    console.error("live agent failed, using local agent", e);
    const r = audience === "clinician" ? clinicianSummary(body.snapshot) : localAgent(q, body.snapshot);
    return Response.json({ ...r, trace: [...r.trace, { agent: "System", note: "Live AI unavailable; answered by offline agent" }] });
  }
}

export async function GET() {
  return Response.json({ live: Boolean(process.env.ANTHROPIC_API_KEY) });
}
