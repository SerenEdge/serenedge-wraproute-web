"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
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
  onReady?: (controller: Controller<S> | null) => void;
};

/** Mounts a 3D scene shortly before it scrolls into view. The parent sets the size. */
export function Stage<S>({ load, state, label, className = "", draggable = false, fallback, onReady }: StageProps<S>) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<StageHandle<S> | null>(null);
  const latest = useRef({ state, onReady });
  const [status, setStatus] = useState<"waiting" | "ready" | "failed">("waiting");

  useEffect(() => {
    latest.current = { state, onReady };
    handle.current?.apply(state);
  });

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let gone = false;
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        try {
          const [{ createStage }, factory] = await Promise.all([import("@/three/stage"), load()]);
          if (gone) return;
          const made = await createStage(node, factory, latest.current.state, draggable);
          if (gone) return made.dispose();
          handle.current = made;
          made.apply(latest.current.state);
          latest.current.onReady?.(made.controller);
          setStatus("ready");
        } catch (error) {
          console.warn("3D scene unavailable", error);
          if (!gone) setStatus("failed");
        }
      },
      { rootMargin: "500px 0px" },
    );
    near.observe(node);
    return () => {
      gone = true;
      near.disconnect();
      latest.current.onReady?.(null);
      handle.current?.dispose();
      handle.current = null;
      setStatus("waiting");
    };
  }, [load, draggable]);

  return (
    <div
      ref={host}
      role="group"
      aria-label={label}
      data-stage={status}
      className={`relative overflow-clip transition-opacity duration-500 ease-route ${status === "waiting" ? "opacity-0" : "opacity-100"} ${draggable && status === "ready" ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""} ${className}`}
    >
      {status === "failed" && fallback}
    </div>
  );
}
