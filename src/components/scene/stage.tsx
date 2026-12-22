"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { lite } from "@/three/quality";
import { Poster, type PosterImages } from "./poster";
import type { Controller, SceneFactory, StageHandle } from "@/three/stage";

type StageProps<S> = {
  /** Loads the scene code. Must be defined outside the component. */
  load: () => Promise<SceneFactory<S>>;
  state: S;
  /** Accessible description of what the scene shows. */
  label: string;
  className?: string;
  draggable?: boolean;
  /** Shown when 3D is not available. */
  fallback?: ReactNode;
  /** Shown until the scene is ready. */
  poster?: PosterImages;
  onReady?: (controller: Controller<S> | null) => void;
  /** Builds the scene this many screens before it comes into view, when a later moment would interrupt something. */
  ahead?: { phone: number; desktop: number };
};

let line: Promise<unknown> = Promise.resolve();

/** Scenes are built one at a time, when the page has a moment. */
function inTurn<T>(job: () => Promise<T>) {
  const turn = line
    .then(() => new Promise<void>((done) => ("requestIdleCallback" in window ? requestIdleCallback(() => done(), { timeout: 400 }) : setTimeout(done, 50))))
    .then(job);
  line = turn.catch(() => {});
  return turn;
}

/** Mounts a 3D scene shortly before it scrolls into view. The parent sets the size. */
export function Stage<S>({ load, state, label, className = "", draggable = false, fallback, poster, onReady, ahead }: StageProps<S>) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<StageHandle<S> | null>(null);
  const latest = useRef({ state, onReady });
  const [status, setStatus] = useState<"waiting" | "ready" | "failed">("waiting");

  useEffect(() => {
    latest.current = { state, onReady };
    handle.current?.apply(state);
  });

  const early = ahead ? `${ahead.phone} ${ahead.desktop}` : "";
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const simple = lite();
    const screens = early ? Number(early.split(" ")[simple ? 0 : 1]) : 0;
    let gone = false;
    let wanted = false;
    let busy = false;

    const release = () => {
      latest.current.onReady?.(null);
      handle.current?.dispose();
      handle.current = null;
      setStatus("waiting");
    };
    const build = async () => {
      busy = true;
      try {
        // Take a place in line before the code arrives, so scenes are built in page order
        const code = Promise.all([import("@/three/stage"), load()]);
        const made = await inTurn(async () => {
          const [{ createStage }, factory] = await code;
          if (gone || !wanted) return null;
          return createStage(node, factory, latest.current.state, draggable, () => {
            // The system took the graphics memory back, so start again if the scene is still needed
            release();
            if (wanted) build();
          });
        });
        if (made && (gone || (simple && !wanted))) made.dispose();
        else if (made) {
          handle.current = made;
          made.apply(latest.current.state);
          latest.current.onReady?.(made.controller);
          setStatus("ready");
        }
        busy = false;
        if (wanted && !gone && !handle.current) build();
      } catch (error) {
        console.warn("3D scene unavailable", error);
        if (!gone) setStatus("failed");
      }
    };

    const near = new IntersectionObserver(
      (entries) => {
        wanted = entries[entries.length - 1].isIntersecting;
        if (wanted && !busy && !handle.current) build();
      },
      { rootMargin: screens ? `60% 0px ${screens * 100}%` : simple ? "60% 0px" : "500px 0px" },
    );
    near.observe(node);
    // Phones only keep the scenes around the one being looked at
    const far = new IntersectionObserver((entries) => !entries[entries.length - 1].isIntersecting && handle.current && release(), { rootMargin: `100% 0px ${screens * 100 + 100}%` });
    if (simple) far.observe(node);

    return () => {
      gone = true;
      near.disconnect();
      far.disconnect();
      release();
    };
  }, [load, draggable, early]);

  return (
    <div
      ref={host}
      role="group"
      aria-label={label}
      data-stage={status}
      className={`relative isolate overflow-clip transition-opacity duration-500 ease-route ${status === "waiting" && !poster ? "opacity-0" : "opacity-100"} ${draggable && status === "ready" ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""} ${className}`}
    >
      {status === "failed" && fallback}
      {poster && <Poster {...poster} shown={status === "waiting" || (status === "failed" && !fallback)} />}
    </div>
  );
}
