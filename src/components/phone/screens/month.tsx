"use client";

import { useState } from "react";
import { AppScreen, Confirmation, primaryButton } from "./shared";

/* Sample hours. Pay is shown as hours because rates are agreed with each driver. */
const weeks = [
  { name: "1 to 7", counted: 38, rush: 17 },
  { name: "8 to 14", counted: 41, rush: 19 },
  { name: "15 to 21", counted: 35, rush: 14 },
  { name: "22 to 28", counted: 23, rush: 10 },
];
const most = Math.max(...weeks.map((week) => week.counted));

export function MonthScreen({ onDone }: { onDone?: () => void }) {
  const [index, setIndex] = useState(3);
  const [sent, setSent] = useState(false);
  const week = weeks[index];
  const total = weeks.reduce((sum, item) => sum + item.counted, 0);

  if (sent) {
    return <Confirmation title="Summary sent" detail="Your hours for the month are in your messages." onDone={onDone} onReset={() => setSent(false)} resetLabel="Back to the month" />;
  }

  return (
    <AppScreen
      title="Your month"
      footer={
        <button type="button" className={primaryButton} onClick={() => setSent(true)}>
          Send me a summary
        </button>
      }
    >
      <div data-spot="total" className="flex flex-col rounded-xl bg-lagoon px-4 py-3 text-on-dark">
        <span className="text-[13px] max-lg:text-sm text-on-dark-secondary">Hours tracked</span>
        <span className="font-display text-[44px] font-medium leading-tight">{total} h</span>
        <span className="text-[13px] max-lg:text-sm text-on-dark-secondary">Paid at the end of the month</span>
      </div>
      <div data-spot="weeks" role="group" aria-label="Weeks. Choose one" className="flex flex-1 items-stretch gap-2">
        {weeks.map((item, i) => (
          <button key={item.name} type="button" aria-pressed={i === index} aria-label={`${item.name}, ${item.counted} hours`} onClick={() => setIndex(i)} className="flex min-h-36 flex-1 flex-col justify-end gap-1.5">
            <span className={`flex flex-col overflow-hidden rounded-md transition-opacity duration-150 ${i === index ? "" : "opacity-45"}`} style={{ height: `${(item.counted / most) * 86}%` }}>
              <span className="bg-coral" style={{ flexGrow: item.rush }} />
              <span className="bg-lagoon" style={{ flexGrow: item.counted - item.rush }} />
            </span>
            <span className="whitespace-nowrap text-[11px] max-lg:text-sm max-lg:tracking-tight text-secondary">{item.name}</span>
          </button>
        ))}
      </div>
      <dl data-spot="rush" aria-live="polite" className="flex flex-col text-sm">
        {[["Tracked", week.counted, "bg-lagoon"], ["At rush hour", week.rush, "bg-coral"]].map(([label, hours, dot]) => (
          <div key={label} className="flex items-center gap-2 border-t border-line py-2">
            <span aria-hidden="true" className={`size-2.5 rounded-sm ${dot}`} />
            <dt>{label}</dt>
            <dd className="ml-auto font-semibold">{hours} h</dd>
          </div>
        ))}
      </dl>
    </AppScreen>
  );
}
