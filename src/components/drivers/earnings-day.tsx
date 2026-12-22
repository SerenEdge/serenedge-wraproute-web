"use client";

import { useState } from "react";
import { Section } from "../section";
import { heading, lede } from "../ui";

type Kind = "off" | "counted" | "rush";

const kinds: Record<Kind, { label: string; title: string; body: string; bar: string; jump: number }> = {
  counted: {
    label: "Counted",
    title: "Hours on the road",
    body: "Every hour you are out with location on counts toward your pay.",
    bar: "h-[62%] bg-lagoon",
    jump: 10,
  },
  rush: {
    label: "Rush hour",
    title: "Rush hours count more",
    body: "Morning and evening rush hours pay a higher hourly rate, because more people see the ad.",
    bar: "h-full bg-coral",
    jump: 17.5,
  },
  off: {
    label: "Location off",
    title: "Off time is not paid",
    body: "Switch location off whenever you like. Those hours, and parking at home overnight, are not counted.",
    bar: "h-[18%] bg-ink/15",
    jump: 12.5,
  },
};

/** An illustrative day, in decimal hours from midnight. */
const day: { from: number; to: number; kind: Kind }[] = [
  { from: 0, to: 6, kind: "off" },
  { from: 6, to: 7, kind: "counted" },
  { from: 7, to: 9, kind: "rush" },
  { from: 9, to: 12, kind: "counted" },
  { from: 12, to: 13, kind: "off" },
  { from: 13, to: 16.5, kind: "counted" },
  { from: 16.5, to: 19, kind: "rush" },
  { from: 19, to: 21, kind: "counted" },
  { from: 21, to: 24, kind: "off" },
];

const clock = (time: number) => `${Math.floor(time)}:${time % 1 ? "30" : "00"}`;

function hoursSoFar(time: number, kind: Kind) {
  return day.reduce((sum, part) => (part.kind === kind ? sum + Math.max(0, Math.min(time, part.to) - part.from) : sum), 0);
}

export function EarningsDay() {
  const [time, setTime] = useState(8);
  const current = day.find((part) => time < part.to) ?? day[day.length - 1];
  const state = kinds[current.kind];
  const rush = hoursSoFar(time, "rush");
  const counted = hoursSoFar(time, "counted") + rush;

  return (
    <Section id="earn" tone="mist-deep" containerClassName="gap-8">
      <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
        <div className="flex max-w-[42rem] flex-col gap-3">
          <h2 className={heading}>How you earn</h2>
          <p className={`${lede} text-secondary`}>
            You are paid for the hours your vehicle is out on the road with the sticker on and location switched on. We pay monthly.
          </p>
        </div>
        <dl className="flex gap-10">
          {[["Counted so far", counted, ""], ["Of that, rush hour", rush, "text-coral-text"]].map(([label, hours, color]) => (
            <div key={label} className="flex flex-col-reverse gap-1">
              <dt className="text-[15px] text-secondary">{label}</dt>
              <dd className={`font-display text-[44px] font-medium leading-none tracking-[-0.02em] ${color}`}>{hours} h</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex min-h-64 flex-1 flex-col gap-2">
        <p className="text-[15px] font-medium text-secondary">An example day. Drag to move through it</p>
        <div className="relative mt-10 min-h-48 flex-1 rounded-lg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-ink">
          <div aria-hidden="true" className="absolute inset-0 flex items-end gap-1">
            {day.map((part) => (
              <span
                key={part.from}
                className={`rounded-md transition-opacity duration-150 ${kinds[part.kind].bar} ${part.from <= time ? "opacity-100" : "opacity-35"}`}
                style={{ flexGrow: part.to - part.from, flexBasis: 0 }}
              />
            ))}
          </div>
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-ink" style={{ left: `${(time / 24) * 100}%` }}>
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 rounded-lg bg-ink px-3 py-1 font-display text-xl font-medium text-on-dark">{clock(time)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={24}
            step={0.5}
            value={time}
            onChange={(event) => setTime(Number(event.target.value))}
            aria-label="Time of day"
            aria-valuetext={`${clock(time)}, ${state.label}. ${counted} hours counted, ${rush} at rush hour`}
            className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
          />
        </div>
        <div aria-hidden="true" className="flex justify-between text-[13px] text-secondary">
          {["0:00", "6:00", "12:00", "18:00", "24:00"].map((mark) => (
            <span key={mark}>{mark}</span>
          ))}
        </div>
      </div>

      <div className="grid gap-x-8 gap-y-6 md:grid-cols-2 lg:grid-cols-4">
        {(["counted", "rush", "off"] as const).map((key) => (
          <button key={key} type="button" aria-pressed={current.kind === key} onClick={() => setTime(kinds[key].jump)} className={`flex flex-col gap-1 text-left transition-opacity duration-150 ${current.kind === key ? "" : "opacity-75 hover:opacity-100"}`}>
            <span className="flex items-center gap-2 font-display text-xl font-medium">
              <span aria-hidden="true" className={`size-3 rounded-sm ${key === "off" ? "bg-ink/25" : key === "rush" ? "bg-coral" : "bg-lagoon"}`} />
              {kinds[key].title}
            </span>
            <span className="text-[15px] leading-relaxed text-secondary">{kinds[key].body}</span>
          </button>
        ))}
        <div className="flex flex-col gap-1">
          <h3 className="font-display text-xl font-medium">Random photo checks</h3>
          <p className="text-[15px] leading-relaxed text-secondary">
            Now and then, or if the vehicle stays in one place for a long time, the app asks for a photo of the vehicle and the ad.
          </p>
        </div>
      </div>
    </Section>
  );
}
