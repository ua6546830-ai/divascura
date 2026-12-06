"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bot, Clock, HeartPulse, Home, Languages, PlayCircle, RotateCcw, Stethoscope, Users } from "lucide-react";
import { Wordmark } from "./Logo";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import type { Role } from "@/lib/types";

const LINKS = [
  { href: "/", key: "overview", icon: Home },
  { href: "/patient", key: "patient", icon: HeartPulse, role: "patient" },
  { href: "/caregiver", key: "caregiver", icon: Users, role: "caregiver" },
  { href: "/doctor", key: "doctor", icon: Stethoscope, role: "doctor" },
  { href: "/assistant", key: "assistant", icon: Bot },
] as const;

export function Nav() {
  const path = usePathname();
  const { state, dispatch, lang, setLang, setRole, ready } = useStore();
  const [open, setOpen] = useState(false);
  const isActive = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const openAlerts = state.alerts.filter((a) => !a.acknowledged);
  const count = (r: Role) => openAlerts.filter((a) => a.audience.includes(r) && (r === "doctor" || a.patientId === (r === "caregiver" ? "nasreen" : state.activePatientId))).length;

  return (
    <>
      <div className="no-print bg-ink px-4 py-1.5 text-center text-[12.5px] font-semibold text-sage">
        {t("simulated", lang)} · <Link href="/about" className="underline underline-offset-2">what's built vs proposed</Link>
      </div>
      <header className="no-print sticky top-0 z-40 border-b border-line bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Link href="/" aria-label="DiVascura home"><Wordmark /></Link>
          <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Main">
            {LINKS.map((l) => {
              const n = "role" in l ? count(l.role) : 0;
              return (
                <Link key={l.href} href={l.href} onClick={() => "role" in l && setRole(l.role)}
                  className={`relative flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-[15px] font-bold transition ${isActive(l.href) ? "bg-ink text-paper" : "text-ink/80 hover:bg-sage"}`}>
                  <l.icon size={17} strokeWidth={2.2} />
                  {t(l.key, lang)}
                  {ready && n > 0 && <span className="ml-0.5 rounded-full bg-copper px-1.5 text-[11px] leading-[18px] text-white">{n}</span>}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/demo" className={`btn ${path === "/demo" ? "btn-primary" : "btn-ghost"} hidden whitespace-nowrap !py-2 sm:inline-flex`}><PlayCircle size={17} /><span className="lg:hidden xl:inline">{t("demo", lang)}</span></Link>
            <button className="btn btn-ghost !px-3 !py-2" onClick={() => setLang(lang === "en" ? "ur" : "en")} aria-label="Switch language">
              <Languages size={17} /><span className={lang === "en" ? "urdu text-sm" : "text-sm"}>{lang === "en" ? "اردو" : "English"}</span>
            </button>
            <div className="relative">
              <button className="btn btn-ghost !px-3 !py-2" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Demo clock">
                <Clock size={17} /><span className="hidden whitespace-nowrap text-sm xl:inline">{ready ? new Date(state.now).toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" }) : "…"}</span>
              </button>
              {open && (
                <div className="card absolute right-0 top-12 z-50 w-72 p-4 shadow-xl" dir="ltr">
                  <div className="kicker mb-1">Demo clock</div>
                  <p className="mb-3 text-sm text-stone">Move time forward to let the rules engine detect missed readings, doses and visits.</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[2, 6, 12].map((h) => <button key={h} className="btn btn-ghost !py-2 text-sm" onClick={() => dispatch({ type: "advance", hours: h })}>+{h} h</button>)}
                  </div>
                  <button className="btn btn-ghost mt-2 w-full !py-2 text-sm" onClick={() => { dispatch({ type: "reset" }); setOpen(false); }}><RotateCcw size={15} />Reset demo data</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      {/* mobile tab bar */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-paper md:hidden" aria-label="Main mobile">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={() => "role" in l && setRole(l.role)} className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${isActive(l.href) ? "text-copper" : "text-stone"}`}>
            <l.icon size={21} />{t(l.key, lang)}
          </Link>
        ))}
      </nav>
    </>
  );
}
