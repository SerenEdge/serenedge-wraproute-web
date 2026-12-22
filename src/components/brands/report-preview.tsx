const figure = "font-display text-[32px] font-extrabold leading-none";
const card = "flex flex-[1_1_130px] flex-col gap-1 rounded-[14px] px-4 py-3.5";

export function ReportPreview() {
  return (
    <div
      role="img"
      aria-label="Sample WrapRoute brand report: a map of Colombo with one tracked route, busy areas and weekly figures"
      className="min-w-0 flex-[1.2_1_500px] overflow-hidden rounded-3xl border-2 border-ink bg-ink text-white"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-base font-bold">Kalu Coffee · Colombo launch</span>
          <span className="text-sm text-fog">Rear panels on 24 three-wheelers</span>
        </div>
        <span className="rounded-lg bg-ink-raised px-2.5 py-1.5 text-[13px] font-semibold">Week 3 of 12</span>
      </div>
      <svg width="100%" viewBox="0 0 640 280" aria-hidden="true" className="block">
        <rect width="640" height="280" fill="#141414" />
        <path d="M0 0 H90 Q78 80 94 140 Q106 210 86 280 H0 Z" fill="#1d2a3a" />
        <text x="14" y="150" fontSize="12" fontWeight="600" fill="#8FA3BA">Sea</text>
        <g stroke="#2f2f2c" strokeWidth="8" fill="none" strokeLinecap="round">
          <path d="M104 10 Q118 140 106 270" />
          <path d="M96 64 H630" />
          <path d="M100 140 H620" />
          <path d="M104 214 H610" />
          <path d="M226 6 V274" />
          <path d="M356 6 Q346 140 368 274" />
          <path d="M500 6 V274" />
        </g>
        <g fill="#FFC20E">
          <rect x="170" y="108" width="26" height="26" rx="5" />
          <rect x="200" y="108" width="26" height="26" rx="5" opacity="0.6" />
          <rect x="170" y="138" width="26" height="26" rx="5" opacity="0.7" />
          <rect x="140" y="138" width="26" height="26" rx="5" opacity="0.35" />
          <rect x="380" y="52" width="26" height="26" rx="5" opacity="0.6" />
          <rect x="410" y="52" width="26" height="26" rx="5" opacity="0.3" />
        </g>
        <path d="M112 256 L 112 214 L 226 214 L 226 140 L 356 140 L 358 64 L 470 64" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="470" cy="64" r="9" fill="#FFC20E" stroke="#ffffff" strokeWidth="3" />
        <text x="180" y="100" fontSize="13" fontWeight="600" fill="#ffffff">Kollupitiya</text>
        <text x="384" y="44" fontSize="13" fontWeight="600" fill="#ffffff">Borella</text>
      </svg>
      <div className="flex flex-wrap gap-2 p-3">
        <div className={`${card} bg-yellow text-ink`}>
          <span className="text-sm font-semibold">Hours in your areas</span>
          <span className={figure}>1,184</span>
          <span className="text-[13px] font-semibold">+9% vs last week</span>
        </div>
        <div className={`${card} bg-ink-raised`}>
          <span className="text-sm text-mist">Distance this week</span>
          <span className={figure}>6,420 km</span>
          <span className="text-[13px] text-fog">24 vehicles</span>
        </div>
      </div>
    </div>
  );
}
