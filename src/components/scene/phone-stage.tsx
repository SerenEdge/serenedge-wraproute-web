"use client";

import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Companion, HandsetState } from "@/three/scenes/handset";
import type { Controller } from "@/three/stage";
import type { PosterImages } from "./poster";
import { Stage } from "./stage";

const load = () => import("@/three/scenes/handset").then((module) => module.handset);

export type Capture = () => string | null;

type PhoneStageProps = {
  label: string;
  angle: number;
  /** Which screen should be showing. A change spins the phone round to it. */
  index?: number;
  /** Must keep its identity between renders unless something about it changes. */
  vehicle?: Companion;
  poster?: PosterImages;
  className?: string;
  children: (index: number, capture: Capture) => ReactNode;
};

/** A solid 3D phone whose screen is live HTML. Drag the body to turn it. */
export function PhoneStage({ label, angle, index = 0, vehicle, poster, className, children }: PhoneStageProps) {
  const [controller, setController] = useState<Controller<HandsetState> | null>(null);
  const screen = controller?.screen;
  const [shown, setShown] = useState(index);
  const wanted = useRef(index);

  const onAway = useCallback(() => setShown(wanted.current), []);
  const onReady = useCallback((next: Controller<HandsetState> | null) => {
    setShown(wanted.current);
    setController(next);
  }, []);
  const capture = () => controller?.capture?.() ?? null;
  const state = useMemo<HandsetState>(() => ({ angle, spins: index, vehicle, onAway }), [angle, index, vehicle, onAway]);
  // Read by the callbacks above, which run after this render.
  const track = useCallback((node: HTMLDivElement | null) => {
    if (node) wanted.current = index;
  }, [index]);

  const content = (
    <div className="relative h-full overflow-clip bg-paper text-cocoa">
      {children(screen ? shown : index, capture)}
      <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-2.5 h-6 w-20 -translate-x-1/2 rounded-full bg-[#140b0a]" />
    </div>
  );

  return (
    <div ref={track} className={className}>
      <Stage
        load={load}
        state={state}
        label={label}
        draggable
        poster={poster}
        onReady={onReady}
        // Floor shadows fade out before the edge of the canvas
        className={`absolute! inset-0 ${vehicle?.route ? "" : "[mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"}`}
        fallback={
          <div className="flex size-full items-center justify-center">
            <div className="h-[620px] w-[300px] overflow-hidden rounded-[52px] border-[10px] border-[#140b0a] shadow-xl">{content}</div>
          </div>
        }
      />
      {screen && createPortal(content, screen)}
    </div>
  );
}
