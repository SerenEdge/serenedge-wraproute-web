"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { segmentGroup } from "./ui";

export type Audience = "brands" | "drivers";

const sides = [
  { key: "brands", href: "/", label: "For brands" },
  { key: "drivers", href: "/drivers", label: "For drivers" },
] as const;

/** Long enough for the pill to arrive before the next page takes over the screen. */
const SLIDE = 280;
const SWIPE = 24;

/** Switches between the two pages. The pill slides across first, then the page follows. Click, tap or swipe it. */
export function AudienceSwitch({ audience, onDone }: { audience: Audience; onDone: () => void }) {
  const router = useRouter();
  const [side, setSide] = useState<Audience>(audience);
  const timer = useRef(0);
  const from = useRef<number | null>(null);

  // Next keeps the page we leave mounted but hidden, so put the pill back for when it returns
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      timer.current = 0;
      setSide(audience);
    },
    [audience],
  );

  const go = (next: Audience) => {
    if (next === audience || timer.current) return;
    setSide(next);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(() => {
      onDone();
      router.push(next === "brands" ? "/" : "/drivers");
    }, still ? 0 : SLIDE);
  };

  const onClick = (event: MouseEvent, next: Audience) => {
    // Opening in a new tab stays the browser's business
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    go(next);
  };

  const onPointerUp = (event: PointerEvent) => {
    const moved = from.current === null ? 0 : event.clientX - from.current;
    from.current = null;
    if (Math.abs(moved) > SWIPE) go(moved > 0 ? "drivers" : "brands");
  };

  return (
    <div
      role="group"
      aria-label="Who is this for"
      onPointerDown={(event) => (from.current = event.clientX)}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (from.current = null)}
      className={`${segmentGroup} w-fit touch-pan-y select-none max-md:w-full`}
    >
      <div className="relative grid flex-1 grid-cols-2">
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-1/2 rounded-[10px] bg-cocoa transition-transform duration-[280ms] ease-route motion-reduce:transition-none ${side === "drivers" ? "translate-x-full" : ""}`}
        />
        {sides.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            draggable={false}
            onClick={(event) => onClick(event, item.key)}
            aria-current={item.key === audience ? "page" : undefined}
            className={`relative inline-flex items-center justify-center whitespace-nowrap rounded-[10px] px-3 py-1 text-base font-bold transition-colors duration-200 max-lg:min-h-11 pointer-coarse:min-h-11 ${item.key === side ? "text-cream" : "text-cocoa hover:text-deep-red"}`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
