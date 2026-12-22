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
    <div className="flex h-full flex-col bg-foam text-ink">
      <svg viewBox="0 0 280 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="block min-h-0 w-full flex-1">
        <rect width="280" height="270" fill="var(--color-mist-deep)" />
        <g stroke="var(--color-foam)" strokeWidth="12" fill="none" strokeLinecap="round">
          <path d="M0 90 H280M0 200 H280M60 0 V270M170 0 V270M244 0 V270" />
        </g>
        <path d="M60 252 V200 H170 V90 H244" fill="none" stroke={on ? "var(--color-lagoon)" : "var(--color-muted)"} strokeWidth="5" strokeDasharray={on ? undefined : "2 10"} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="244" cy="90" r="9" fill={on ? "var(--color-coral)" : "var(--color-muted)"} stroke="var(--color-foam)" strokeWidth="3" />
      </svg>
      <div className="flex flex-col gap-2.5 px-4 pb-6 pt-3">
        <div className="flex items-center justify-between">
          <span className="text-[17px] font-semibold">{on ? "On the road" : "Not tracking"}</span>
          <span className={`rounded-md px-2 py-1 text-xs max-lg:text-sm font-semibold ${on ? "bg-coral" : "bg-mist-deep text-secondary"}`}>{on ? "Rush hour" : "Not paid"}</span>
        </div>
        <div className="flex gap-2">
          {[["Tracked today", "4 h 20 m"], ["This week", "23 h"]].map(([label, value]) => (
            <div key={label} className="flex flex-1 flex-col gap-0.5 rounded-xl bg-mist px-3 py-2">
              <span className="text-xs max-lg:text-sm text-secondary">{label}</span>
              <span className="font-display text-xl font-semibold">{value}</span>
            </div>
          ))}
        </div>
        <button type="button" role="switch" aria-checked={on} aria-describedby={`${id}-note`} onClick={() => onTracking(!on)} className="flex min-h-11 items-center justify-between rounded-xl border border-line px-3 text-sm font-semibold">
          Tracking {on ? "on" : "off"}
          <span aria-hidden="true" className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-150 ${on ? "bg-lagoon" : "bg-muted"}`}>
            <span className={`size-5 rounded-full transition-transform duration-150 ease-route ${on ? "translate-x-5 bg-coral" : "bg-foam"}`} />
          </span>
        </button>
        <span id={`${id}-note`} className="text-xs max-lg:text-sm leading-[1.4] text-secondary">
          Switch it off any time. Only tracked hours are paid.
        </span>
        <button type="button" className={primaryButton} onClick={() => setEnded(true)}>
          End drive
        </button>
      </div>
    </div>
  );
}
