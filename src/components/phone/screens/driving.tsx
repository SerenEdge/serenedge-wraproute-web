"use client";

import { useId, useState } from "react";
import { Confirmation, primaryButton } from "./shared";

type DrivingScreenProps = { on: boolean; onTracking: (on: boolean) => void; onDone?: () => void };

export function DrivingScreen({ on, onTracking, onDone }: DrivingScreenProps) {
  const id = useId();
  const [ended, setEnded] = useState(false);

  if (ended) {
    return <Confirmation title="Drive saved" detail="4 h 20 m tracked today, 23 h this week." onDone={onDone} onReset={() => setEnded(false)} resetLabel="Back to the map" />;
  }

  return (
    <div className="flex h-full flex-col on-light bg-paper text-cocoa">
      {/* Drawn as in the brand kit: sand blocks, paper roads, the route in red up to one cocoa dot */}
      <svg viewBox="0 0 280 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="block min-h-0 w-full flex-1">
        <rect width="280" height="270" fill="var(--color-sand)" />
        <path d="M0 90H280M0 200H280M60 0V270M170 0V270M244 0V270" stroke="var(--color-paper)" strokeWidth="13" fill="none" />
        <path d="M60 252V200H170V90H244" fill="none" stroke={on ? "var(--color-tuk-red)" : "var(--color-clay)"} strokeWidth="9" strokeDasharray={on ? undefined : "1 14"} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="244" cy="90" r="12" fill="var(--color-cocoa)" />
      </svg>
      <div className="flex flex-col gap-2.5 px-4 pb-6 pt-3">
        <div className="flex items-center justify-between">
          <span className="font-display text-xl tracking-[-0.03em]">{on ? "On the road" : "Not tracking"}</span>
          <span className={`rounded-md px-2 py-1 text-xs max-lg:text-sm font-bold ${on ? "bg-blush" : "bg-sand text-clay"}`}>{on ? "Rush hour" : "Not paid"}</span>
        </div>
        <div className="flex gap-2">
          {[["Tracked today", "4 h 20 m"], ["This week", "23 h"]].map(([label, value]) => (
            <div key={label} className="flex flex-1 flex-col gap-0.5 rounded-xl bg-cream px-3 py-2">
              <span className="text-xs max-lg:text-sm text-clay">{label}</span>
              <span className="font-display text-[22px] leading-tight tracking-[-0.03em]">{value}</span>
            </div>
          ))}
        </div>
        <button type="button" role="switch" aria-checked={on} aria-describedby={`${id}-note`} onClick={() => onTracking(!on)} className="flex min-h-11 items-center justify-between rounded-xl border-2 border-sand px-3 text-sm font-bold">
          Tracking {on ? "on" : "off"}
          <span aria-hidden="true" className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-150 ${on ? "bg-tuk-red" : "bg-clay"}`}>
            <span className={`size-5 rounded-full bg-paper transition-transform duration-150 ease-route ${on ? "translate-x-5" : ""}`} />
          </span>
        </button>
        <span id={`${id}-note`} className="text-xs max-lg:text-sm leading-[1.4] text-clay">
          Switch it off any time. Only tracked hours are paid.
        </span>
        <button type="button" className={primaryButton} onClick={() => setEnded(true)}>
          End drive
        </button>
      </div>
    </div>
  );
}
