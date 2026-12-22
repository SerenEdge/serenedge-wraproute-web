"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { TrackedDayState } from "@/three/scenes/tracked-day";
import { Stage } from "../scene/stage";
import { card, container, heading, lede } from "../ui";

const load = () => import("@/three/scenes/tracked-day").then((module) => module.trackedDay);

/** An illustrative day of driving, in decimal hours. */
const day = [
  { from: 6, to: 7 },
  { from: 7, to: 9, rush: true },
  { from: 9, to: 12 },
  { from: 12, to: 13.5 },
  { from: 13.5, to: 16.5 },
  { from: 16.5, to: 19, rush: true },
  { from: 19, to: 21 },
];
const START = day[0].from;
const END = day[day.length - 1].to;

const clock = (time: number) => `${Math.floor(time)}:${String(Math.floor((time % 1) * 60)).padStart(2, "0")}`;
const partAt = (time: number) => Math.max(0, day.findIndex((part) => time < part.to || part.to === END));

export function EarningsDay() {
  const [time, setTime] = useState(START);
  const [on, setOn] = useState(() => day.map((part) => part.from !== 12));
  const root = useRef<HTMLElement>(null);
  const touched = useRef(false);
  const grip = useRef<{ x: number; moving: boolean } | null>(null);

  // The day plays once by itself, then it is the visitor's
  useEffect(() => {
    const scene = root.current?.querySelector("[data-stage]");
    if (!scene || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const seen = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (!entry.isIntersecting) return;
        timer = window.setInterval(() => {
          if (touched.current) clearInterval(timer);
          else setTime((value) => Math.min(END, Math.round((value + 0.05) * 100) / 100));
        }, 50);
      },
      { threshold: 0.5 },
    );
    seen.observe(scene);
    return () => {
      seen.disconnect();
      clearInterval(timer);
    };
  }, []);

  /* A finger drags anywhere on the bar, and only once it moves sideways, so a scroll that starts here stays a scroll. */
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const share = Math.min(1, Math.max(0, (event.clientX - left) / width));
    setTime(Math.round((START + share * (END - START)) * 4) / 4);
  };
  const onGrip = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    if (event.type === "pointerdown") grip.current = { x: event.clientX, moving: false };
    else if (event.type === "pointercancel") grip.current = null;
    else if (grip.current) {
      grip.current.moving ||= Math.abs(event.clientX - grip.current.x) > 6;
      if (grip.current.moving || event.type === "pointerup") {
        touched.current = true;
        follow(event);
      }
      if (event.type === "pointerup") grip.current = null;
    }
  };

  const index = partAt(time);
  const part = day[index];
  const tracking = on[index];
  const sum = (test: (i: number) => boolean) => day.reduce((total, item, i) => (test(i) ? total + Math.max(0, Math.min(time, item.to) - item.from) : total), 0);
  const half = (hours: number) => `${Math.floor(hours * 2 + 0.001) / 2} h`;
  const totals = [
    { label: "Paid", value: half(sum((i) => on[i])), earned: true },
    { label: "Of that, at the rush hour rate", value: half(sum((i) => on[i] && !!day[i].rush)) },
    { label: "Tracking off, not paid", value: half(sum((i) => !on[i])) },
  ];

  const tracked = useCallback((at: number) => on[partAt(at)], [on]);
  const state = useMemo<TrackedDayState>(() => ({ time, from: START, to: END, tracked }), [time, tracked]);

  return (
    <section
      ref={root}
      id="earn"
      data-section
      tabIndex={-1}
      aria-labelledby="earn-title"
      onPointerDown={(event) => (touched.current ||= event.pointerType === "mouse")}
      onClick={() => (touched.current = true)}
      onKeyDown={() => (touched.current = true)}
      className="flex min-h-[calc(100svh-var(--nav-height))] flex-col overflow-clip on-red bg-tuk-red text-paper max-lg:pt-8 flat:grid flat:grid-cols-2 flat:content-start"
    >
      <Stage load={load} state={state} label={`A tuk-tuk driving through Colombo at ${clock(time)}. The line behind it is red where tracking was on and pale where it was off`} className="max-lg:order-2 max-lg:mt-5 max-lg:h-[clamp(190px,calc(100svh-var(--nav-height)-364px),460px)] flat:row-span-3 flat:h-[calc(100svh-var(--nav-height))]! lg:min-h-[280px] lg:flex-1" />

      <div className={`${container} flex w-full flex-col gap-5 py-7 max-lg:contents`}>
        <div className="grid items-start gap-x-12 gap-y-6 max-lg:contents lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="flex flex-col gap-3 max-lg:order-1 max-lg:mx-5 sm:max-lg:mx-6 flat:col-span-2">
            <h2 id="earn-title" className={heading}>You are paid while tracking is on</h2>
            <p className={`${lede} max-w-[54rem] max-lg:text-base max-lg:leading-normal`}>
              Switch it on when you start driving and off whenever you want. We pay monthly for tracked hours only, and rush hours pay a higher rate.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={tracking}
            onClick={() => setOn((all) => all.map((value, i) => (i === index ? !value : value)))}
            className={`${card} flex min-h-14 items-center justify-between gap-6 px-4 py-2 text-left outline-paper transition-colors duration-150 hover:bg-cream max-lg:order-3 max-lg:mx-5 max-lg:mt-4 sm:max-lg:mx-6 lg:mt-2 lg:min-h-16 lg:px-5 lg:py-3`}
          >
            <span className="flex w-52 flex-col">
              <span className="font-display text-xl tracking-[-0.03em]">Tracking {tracking ? "on" : "off"}</span>
              <span className="leading-snug text-clay">{clock(part.from)} to {clock(part.to)}{part.rush ? ", rush hour" : ""}</span>
            </span>
            <span aria-hidden="true" className={`flex h-8 w-14 items-center rounded-full p-1 transition-colors duration-150 ${tracking ? "bg-tuk-red" : "bg-clay"}`}>
              <span className={`size-6 rounded-full bg-paper transition-transform duration-150 ease-route ${tracking ? "translate-x-6" : ""}`} />
            </span>
          </button>
        </div>

        <div className={`${card} flex flex-col gap-4 p-4 max-lg:order-4 max-lg:mx-5 max-lg:mb-6 max-lg:mt-3 sm:max-lg:mx-6 lg:px-5`}>
          <div className="flex flex-col gap-2">
            <div
              onPointerDown={onGrip}
              onPointerMove={onGrip}
              onPointerUp={onGrip}
              onPointerCancel={onGrip}
              className="relative h-12 touch-pan-y rounded-lg lg:h-14 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-cocoa"
            >
              <div aria-hidden="true" className="absolute inset-0 flex items-end gap-0.5 overflow-hidden rounded-lg">
                {day.map((item, i) => {
                  const done = Math.min(1, Math.max(0, (time - item.from) / (item.to - item.from)));
                  return (
                    <span key={item.from} className={`relative overflow-hidden rounded-sm bg-sand ${item.rush ? "h-full" : "h-3/5"}`} style={{ flexGrow: item.to - item.from, flexBasis: 0 }}>
                      <span className={`absolute inset-0 origin-left ${on[i] ? "bg-tuk-red" : "bg-clay"}`} style={{ transform: `scaleX(${done})` }} />
                    </span>
                  );
                })}
              </div>
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 rounded-full bg-cocoa" style={{ left: `${((time - START) / (END - START)) * 100}%` }} />
              <input
                type="range"
                min={START}
                max={END}
                step={0.25}
                value={time}
                onChange={(event) => setTime(Number(event.target.value))}
                aria-label="Time of day"
                aria-valuetext={`${clock(time)}, tracking ${tracking ? "on" : "off"}. ${totals[0].value} paid so far`}
                className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0 pointer-coarse:pointer-events-none"
              />
            </div>
            <div className="flex justify-between gap-4 leading-snug text-clay">
              <span>An example day. Drag to move through it, tall blocks are rush hours</span>
              <span className="font-display tabular-nums text-cocoa">{clock(time)}</span>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-x-3 lg:flex lg:flex-wrap lg:gap-x-12 lg:gap-y-4">
            {totals.map((item) => (
              <div key={item.label} className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:gap-3">
                <dd className={`order-first font-display text-[32px] leading-none tracking-[-0.04em] lg:text-[40px] ${item.earned ? "text-paid-green" : ""}`}>{item.value}</dd>
                <dt className="leading-snug text-clay">{item.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
