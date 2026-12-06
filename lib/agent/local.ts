// Offline agent used when no AI key is configured. Same orchestration shape as the live agent:
// orchestrator → specialist agent → tools over the patient's record → grounded answer.
import { searchKB } from "./knowledge";
import { asksMedChange, detectLang, EMERGENCY, Lang, MED_DEFER, redFlag } from "./safety";
import type { Snapshot } from "./snapshot";

export interface TraceStep { agent: string; tool?: string; note: string }
export interface AgentReply { answer: string; trace: TraceStep[]; sources: string[]; mode: "live" | "local"; safety?: "emergency" | "med-change"; lang: Lang }

const pick = (l: Lang, en: string, roman: string, ur: string) => (l === "ur" ? ur : l === "roman" ? roman : en);

type Intent = "bp" | "glucose" | "a1c" | "adherence" | "appointment" | "summary" | "knowledge" | "greeting";

export function routeIntent(q: string): Intent {
  const s = q.toLowerCase();
  if (/^(hi|hello|salam|assalam|aoa|hey)\b|السلام/.test(s)) return "greeting";
  if (/summar|overview|how am i doing|kaisa chal|report|خلاصہ/.test(s)) return "summary";
  if (/hba1c|a1c|3 month/.test(s)) return "a1c";
  if (/miss|forgot|bhool|dose|dawa|dawai|medicine|tablet|adherence|دوا/.test(s)) return "adherence";
  if (/appointment|visit|doctor kab|next review|ملاقات/.test(s)) return "appointment";
  if (/(sugar|glucose|shugar|شوگر)/.test(s) && /(my|mera|meri|trend|last|reading|today|aaj|kaisi|kya)/.test(s) && !/what is|kya hota/.test(s)) return "glucose";
  if (/(bp|blood pressure|pressure|بلڈ پریشر)/.test(s) && /(my|mera|meri|trend|last|reading|today|aaj|kaisa|kya)/.test(s) && !/what is|how to|kaise naap/.test(s)) return "bp";
  return "knowledge";
}

export function localAgent(q: string, snap: Snapshot): AgentReply {
  const lang = detectLang(q);
  const trace: TraceStep[] = [{ agent: "Safety layer", note: "Red-flag and medication-change check (rules, no AI)" }];
  if (redFlag(q)) {
    trace.push({ agent: "Alert & Triage", tool: "raise_urgent_alert", note: "Emergency message returned; caregiver/doctor notified per consent" });
    return { answer: EMERGENCY[lang], trace, sources: ["DiVascura safety rules"], mode: "local", safety: "emergency", lang };
  }
  if (asksMedChange(q)) {
    trace.push({ agent: "Medication Adherence", note: "Dose-change request deferred to clinician" });
    return { answer: MED_DEFER[lang], trace, sources: ["DiVascura clinical boundaries"], mode: "local", safety: "med-change", lang };
  }
  const intent = routeIntent(q);
  trace.push({ agent: "Orchestrator", note: `Intent: ${intent}` });
  trace.push({ agent: "Patient Context", tool: "get_patient_snapshot", note: `${snap.conditions.join(" + ")}, ${snap.openAlerts.length} open alerts` });
  const sources: string[] = ["Your DiVascura record"];
  let answer = "";

  if (intent === "greeting") {
    answer = pick(lang, `Hello ${snap.name.split(" ")[0]}. I can explain your BP and sugar readings, your medicines schedule and what your guideline ranges mean. What would you like to know?`,
      `Assalam o alaikum ${snap.name.split(" ")[0]}. Main aap ki BP aur sugar readings, dawaon ka schedule aur ranges samjha sakta hoon. Kya jaanna chahen ge?`,
      `السلام علیکم ${snap.name.split(" ")[0]}۔ میں آپ کی بی پی اور شوگر ریڈنگز، دواؤں کا شیڈول اور رینجز سمجھا سکتا ہوں۔ آپ کیا جاننا چاہیں گی؟`);
  } else if (intent === "bp") {
    trace.push({ agent: "Hypertension Care", tool: "get_bp_summary", note: "Last reading, 7-day mean vs previous week" });
    const b = snap.bp;
    if (!b?.last) answer = pick(lang, "I don't see any BP readings yet. Log one from the Patient page.", "Abhi koi BP reading nahi hai. Patient page se reading darj karein.", "ابھی کوئی بی پی ریڈنگ نہیں۔ پیشنٹ پیج سے ریڈنگ درج کریں۔");
    else answer = pick(lang,
      `Your last BP was ${b.last.value} mmHg (${b.last.when}), in the "${b.last.category}" range. Your 7-day average is ${b.mean7 ?? "n/a"}${b.mean7prev ? ` compared with ${b.mean7prev} the week before` : ""}. ${b.aboveTarget7} of ${b.n7} readings this week were at or above your target of ${snap.bpTarget}. Your doctor will see this trend at your next review.`,
      `Aap ki aakhri BP ${b.last.value} mmHg thi (${b.last.when}), "${b.last.category}" range mein. 7 din ki average ${b.mean7 ?? "n/a"} hai${b.mean7prev ? `, pichle hafte ${b.mean7prev} thi` : ""}. Is hafte ${b.n7} mein se ${b.aboveTarget7} readings target ${snap.bpTarget} se zyada thin. Doctor yeh trend review mein dekhenge.`,
      `آپ کی آخری بی پی ${b.last.value} تھی (${b.last.when})۔ سات دن کی اوسط ${b.mean7 ?? "—"} ہے${b.mean7prev ? `، پچھلے ہفتے ${b.mean7prev} تھی` : ""}۔ اس ہفتے ${b.n7} میں سے ${b.aboveTarget7} ریڈنگز ہدف سے زیادہ تھیں۔ ڈاکٹر یہ رجحان دیکھیں گے۔`);
  } else if (intent === "glucose") {
    trace.push({ agent: "Diabetes Care", tool: "get_glucose_summary", note: "Last reading, 14-day range bands, GMI estimate" });
    const g = snap.glucose;
    if (!g?.last) answer = pick(lang, "I don't see any glucose readings yet.", "Abhi koi sugar reading nahi hai.", "ابھی کوئی شوگر ریڈنگ نہیں۔");
    else answer = pick(lang,
      `Your last glucose was ${g.last.value} mg/dL (${g.last.context}, ${g.last.when}). Over 14 days, ${g.tir14.inRange}% of your ${g.tir14.n} readings were in the 70–180 range and ${g.lows14} were below 70. Average ${g.mean14} mg/dL. (Fingerstick readings give an estimate, not CGM time in range.)`,
      `Aap ki aakhri sugar ${g.last.value} mg/dL thi (${g.last.when}). 14 din mein ${g.tir14.n} readings mein se ${g.tir14.inRange}% 70–180 range mein thin aur ${g.lows14} readings 70 se kam thin. Average ${g.mean14} mg/dL.`,
      `آپ کی آخری شوگر ${g.last.value} mg/dL تھی (${g.last.when})۔ چودہ دن میں ${g.tir14.inRange}% ریڈنگز 70 سے 180 کی رینج میں تھیں اور ${g.lows14} ریڈنگز 70 سے کم تھیں۔ اوسط ${g.mean14}۔`);
  } else if (intent === "a1c") {
    trace.push({ agent: "Diabetes Care", tool: "get_labs", note: "HbA1c history" });
    const last = snap.hba1c?.at(-1);
    const kb = searchKB("hba1c")[0];
    sources.push(kb.source);
    answer = last ? `Your last recorded HbA1c was ${last.value}% (${last.when}). ${kb.text}${snap.glucose?.gmi14 ? ` From your recent readings the estimated GMI is ${snap.glucose.gmi14}%, an estimate only.` : ""}` : kb.text;
  } else if (intent === "adherence") {
    trace.push({ agent: "Medication Adherence", tool: "get_adherence", note: "7-day doses taken vs due" });
    const a = snap.adherence7;
    answer = pick(lang,
      `In the last 7 days you took ${a.taken} of ${a.due} scheduled doses (${a.pct ?? 0}%).${a.missed.length ? ` Missed: ${a.missed.slice(0, 3).join("; ")}.` : ""} If you miss a dose, follow the instructions your doctor or pharmacist gave you, and don't double up unless they told you to. Your medicines: ${snap.meds.map((m) => `${m.name} ${m.dose} at ${m.times.join(", ")}`).join("; ")}.`,
      `Pichle 7 din mein aap ne ${a.due} mein se ${a.taken} doses li (${a.pct ?? 0}%).${a.missed.length ? ` Reh gayi: ${a.missed.slice(0, 3).join("; ")}.` : ""} Dose reh jaye to doctor ya pharmacist ki hidayat par amal karein, khud se double na karein.`,
      `پچھلے سات دن میں آپ نے ${a.due} میں سے ${a.taken} خوراکیں لیں (${a.pct ?? 0}%)۔ خوراک رہ جائے تو ڈاکٹر یا فارماسسٹ کی ہدایت پر عمل کریں، خود سے دگنی نہ کریں۔`);
  } else if (intent === "appointment") {
    trace.push({ agent: "Appointment Management", tool: "get_appointments", note: "Next scheduled visit" });
    answer = snap.nextAppointment ? pick(lang, `Your next appointment: ${snap.nextAppointment}. Bring your DiVascura report (Patient → Report).`, `Aap ki agli appointment: ${snap.nextAppointment}. Apni report saath layein.`, `آپ کی اگلی ملاقات: ${snap.nextAppointment}۔ اپنی رپورٹ ساتھ لائیں۔`)
      : pick(lang, "No upcoming appointment is scheduled.", "Koi agli appointment schedule nahi hai.", "کوئی اگلی ملاقات طے نہیں۔");
  } else if (intent === "summary") {
    trace.push({ agent: "Clinical Reporting", tool: "summarise_record", note: "BP, glucose, adherence, alerts" });
    const parts = [
      snap.bp?.last && `BP 7-day average ${snap.bp.mean7} (last ${snap.bp.last.value}), ${snap.bp.aboveTarget7}/${snap.bp.n7} above target`,
      snap.glucose?.last && `glucose ${snap.glucose.tir14.inRange}% in 70–180 over 14 days, ${snap.glucose.lows14} lows`,
      `adherence ${snap.adherence7.pct ?? 0}% (7 days)`,
      snap.openAlerts.length ? `${snap.openAlerts.length} open alert(s): ${snap.openAlerts.map((a) => a.title).join("; ")}` : "no open alerts",
    ].filter(Boolean);
    answer = `Summary for ${snap.name}: ${parts.join("; ")}.${snap.nextAppointment ? ` Next: ${snap.nextAppointment}.` : ""}`;
  } else {
    const hits = searchKB(q);
    trace.push({ agent: "Clinical Knowledge Retrieval", tool: "search_approved_kb", note: hits.length ? hits.map((h) => h.id).join(", ") : "no match" });
    if (hits.length) { answer = hits.map((h) => h.text).join("\n\n"); sources.push(...hits.map((h) => h.source)); }
    else answer = pick(lang, "I don't have an approved answer for that yet, so I won't guess. I've noted it for your care team. You can ask me about your readings, medicines, appointments, BP or sugar ranges, diet or foot care.",
      "Is sawal ka mustanad jawab abhi mere paas nahi, is liye andaza nahi lagaunga. Aap readings, dawaon, appointment, BP/sugar range, khane ya paon ki dekhbhal ke baare mein pooch sakti hain.",
      "اس سوال کا منظور شدہ جواب ابھی میرے پاس نہیں، اس لیے اندازہ نہیں لگاؤں گا۔ آپ ریڈنگز، دواؤں، ملاقات، رینج، خوراک یا پاؤں کی دیکھ بھال کے بارے میں پوچھ سکتی ہیں۔");
  }
  return { answer, trace, sources, mode: "local", lang };
}

/** Deterministic pre-visit summary for clinicians (used when no AI key is set). */
export function clinicianSummary(snap: Snapshot): AgentReply {
  const lines: string[] = [];
  const b = snap.bp, g = snap.glucose, a = snap.adherence7;
  if (b?.last) lines.push(`• BP: 7-day mean ${b.mean7}${b.mean7prev ? ` (prev. week ${b.mean7prev})` : ""}; ${b.aboveTarget7}/${b.n7} readings ≥ target ${snap.bpTarget}; last ${b.last.value} (${b.last.when}).`);
  if (g?.last) lines.push(`• Glucose: ${g.tir14.inRange}% of ${g.tir14.n} readings in 70–180 mg/dL (14 d), ${g.lows14} below 70; mean ${g.mean14} mg/dL.${snap.hba1c?.length ? ` Last lab HbA1c ${snap.hba1c.at(-1)!.value}% (${snap.hba1c.at(-1)!.when}).` : ""}${g.gmi14 ? ` GMI estimate ${g.gmi14}% (fingerstick, not lab).` : ""}`);
  lines.push(`• Adherence: ${a.taken}/${a.due} doses (${a.pct ?? 0}%) in 7 days.${a.missed.length ? ` Missed: ${a.missed.slice(0, 3).join("; ")}.` : ""}`);
  lines.push(snap.openAlerts.length ? `• Open alerts: ${snap.openAlerts.map((x) => x.title).join("; ")}.` : "• No open alerts.");
  const review: string[] = [];
  if (b && b.n7 && b.aboveTarget7 / b.n7 >= 0.5) review.push("BP mostly above target: is treatment review or adherence support needed?");
  if (g && g.lows14 > 0) review.push("Hypoglycaemia episodes logged: review timing and regimen?");
  if (a.pct !== null && a.pct < 80) review.push("Adherence under 80%: explore barriers?");
  if (review.length) lines.push(`• For review: ${review.join(" ")}`);
  return {
    answer: lines.join("\n"),
    trace: [
      { agent: "Orchestrator", note: "Clinician pre-visit summary" },
      { agent: "Hypertension Care", tool: "get_bp_summary", note: "read record" },
      { agent: "Diabetes Care", tool: "get_glucose_summary", note: "read record" },
      { agent: "Medication Adherence", tool: "get_medications_and_adherence", note: "read record" },
      { agent: "Care Coordination", tool: "get_alerts_and_appointments", note: "read record" },
      { agent: "Clinical Reporting", note: "Template summary (offline mode)" },
    ],
    sources: ["Patient's DiVascura record"], mode: "local", lang: "en",
  };
}
