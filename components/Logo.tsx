export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path d="M3 12 C 12 12, 14 20, 22 20" fill="none" stroke="#D5B76A" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M3 28 C 12 28, 14 20, 22 20" fill="none" stroke="#638477" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M22 20 L 26 20 L 28.5 14 L 31.5 26 L 34 20 L 37 20" fill="none" stroke="#20352E" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <Mark />
      <span className="font-serif text-[1.45rem] leading-none tracking-tight">DiVascura</span>
    </span>
  );
}

/** Two signals converging into one: the brand motif, used large on the landing page. */
export function Converge({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 220" className={className} aria-hidden>
      <path d="M0 50 C 60 20, 90 90, 140 60 S 220 30, 260 70 S 320 105, 360 110" fill="none" stroke="#D5B76A" strokeWidth="4" strokeLinecap="round" />
      <path d="M0 170 L 40 170 L 52 140 L 66 196 L 78 170 L 140 170 L 152 145 L 166 192 L 178 170 L 250 160 C 300 150, 330 115, 360 110" fill="none" stroke="#638477" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M360 110 L 420 110 L 434 80 L 450 140 L 464 110 L 600 110" fill="none" stroke="#20352E" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="360" cy="110" r="7" fill="#20352E" />
    </svg>
  );
}
