"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, ChevronDown, ShieldCheck, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { buildSnapshot } from "@/lib/agent/snapshot";
import type { AgentReply } from "@/lib/agent/local";
import { t } from "@/lib/i18n";

interface Msg { role: "user" | "assistant"; content: string; reply?: AgentReply }

const SUGGEST = [
  "How is my BP this week?",
  "Meri sugar kaisi hai?",
  "I missed my evening dose, what now?",
  "What should I do if my sugar is low?",
  "میری اگلی ملاقات کب ہے؟",
  "Can I stop amlodipine?",
];

export function Chat({ compact = false }: { compact?: boolean }) {
  const { state, patient, lang, dispatch } = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState<boolean | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { fetch("/api/agent").then((r) => r.json()).then((j) => setLive(j.live)).catch(() => setLive(false)); }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [msgs, busy]);

  async function send(q: string) {
    if (!q.trim() || busy) return;
    const history = msgs.map((m) => ({ role: m.role, content: m.content }));
    setMsgs((m) => [...m, { role: "user", content: q }]);
    setText(""); setBusy(true);
    try {
      const snapshot = buildSnapshot(patient, state.alerts, state.now);
      const r = await fetch("/api/agent", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: q, snapshot, history }) });
      const reply = (await r.json()) as AgentReply;
      setMsgs((m) => [...m, { role: "assistant", content: reply.answer, reply }]);
      dispatch({ type: "audit", event: { actor: "ai", patientId: patient.id, action: "AI assistant answered", detail: `${reply.mode} · ${reply.trace.filter((s) => s.tool).map((s) => s.tool).join(", ") || "no tools"}${reply.safety ? ` · safety: ${reply.safety}` : ""}` } });
    } catch {
      setMsgs((m) => [...m, { role: "assistant", content: "Connection problem. Please try again." }]);
    } finally { setBusy(false); }
  }

  return (
    <div className={`flex flex-col ${compact ? "h-[560px]" : "h-[calc(100vh-15rem)] min-h-[520px]"}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-bold">
        <span className="chip bg-sage text-deep"><ShieldCheck size={13} />Safety rules run first</span>
        {live !== null && <span className={`chip ${live ? "bg-[#F4EBD3] text-goldtext" : "bg-[#E8ECEF] text-[#3F5560]"}`}><Sparkles size={13} />{live ? "Live AI agent" : "Offline agent (no AI key set)"}</span>}
        <span className="chip bg-paper text-stone border border-line">Reading: {patient.name} (simulated)</span>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-line bg-paper p-4" aria-live="polite">
        {!msgs.length && (
          <div className="py-6 text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-sage text-deep"><Bot /></div>
            <p className="font-serif text-2xl">One assistant for sugar and BP</p>
            <p className="mx-auto mt-1 max-w-md text-[15px] text-stone">It reads this patient's shared record through tools, answers in English, Urdu or Roman Urdu, and never diagnoses or changes medicines.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {SUGGEST.map((s) => <button key={s} onClick={() => send(s)} className={`rounded-full border border-line bg-white px-3 py-1.5 text-sm font-semibold hover:border-ink ${/[؀-ۿ]/.test(s) ? "urdu" : ""}`}>{s}</button>)}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            {m.role === "user" ? (
              <div className={`max-w-[80%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-paper ${/[؀-ۿ]/.test(m.content) ? "urdu" : ""}`} dir="auto">{m.content}</div>
            ) : (
              <div className="max-w-[92%]">
                <div className={`rounded-2xl rounded-bl-md px-4 py-3 text-[16px] leading-relaxed whitespace-pre-wrap ${m.reply?.safety === "emergency" ? "border border-danger/40 bg-dangerbg font-semibold text-danger" : "bg-sage"} ${m.reply?.lang === "ur" ? "urdu" : ""}`} dir="auto">{m.content}</div>
                {m.reply && <Trace r={m.reply} />}
              </div>
            )}
          </div>
        ))}
        {busy && <div className="flex items-center gap-2 text-sm font-semibold text-stone"><span className="h-2 w-2 animate-pulse rounded-full bg-copper" />Agents reading the record…</div>}
        <div ref={end} />
      </div>

      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("ask", lang)} aria-label="Message" dir="auto" />
        <button className="btn btn-primary !px-4" disabled={busy || !text.trim()} aria-label="Send"><ArrowUp size={20} /></button>
      </form>
    </div>
  );
}

function Trace({ r }: { r: AgentReply }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-1.5 text-xs">
      <button onClick={() => setOpen(!open)} className="inline-flex items-center gap-1 font-bold text-stone hover:text-ink">
        <ChevronDown size={14} className={open ? "rotate-180" : ""} />Agent trace · {r.trace.filter((s) => s.tool).length} tool calls · {r.mode === "live" ? "live AI" : "offline agent"}
      </button>
      {open && (
        <ol className="mt-2 space-y-1 border-l-2 border-gold pl-3">
          {r.trace.map((s, i) => <li key={i}><b>{s.agent}</b>{s.tool && <code className="ml-1 rounded bg-white px-1">{s.tool}</code>} <span className="text-stone">{s.note}</span></li>)}
          <li className="pt-1 text-stone">Sources: {r.sources.join(" · ")}</li>
        </ol>
      )}
    </div>
  );
}
