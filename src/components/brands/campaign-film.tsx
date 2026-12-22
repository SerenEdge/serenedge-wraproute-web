"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import tall1 from "@/assets/film-tall-1.webp";
import tall2 from "@/assets/film-tall-2.webp";
import tall3 from "@/assets/film-tall-3.webp";
import tall4 from "@/assets/film-tall-4.webp";
import wide1 from "@/assets/film-wide-1.webp";
import wide2 from "@/assets/film-wide-2.webp";
import wide3 from "@/assets/film-wide-3.webp";
import wide4 from "@/assets/film-wide-4.webp";

/* The film covers the steps between the two moments where the view stands still. */
const FROM = 0.55;
const TO = 3.65;
const PER_STEP = 200;
const RATE = 30;
/** Pictures a second below which movement reads as ticking, so the film never goes slower than this. */
const SLOWEST = 36;

type Shape = { src: string; stills: StaticImageData[] };
const shapes: Record<"wide" | "tall", Shape> = {
  wide: { src: "/film/campaign-wide-4.mp4", stills: [wide1, wide2, wide3, wide4] },
  tall: { src: "/film/campaign-tall-4.mp4", stills: [tall1, tall2, tall3, tall4] },
};

const picture = (at: number) => Math.round((Math.min(TO, Math.max(FROM, at)) - FROM) * PER_STEP);

/** The campaign as a rendered film. `at` runs from 0 to 4; `rest` is where the scroll will stop. */
export function CampaignFilm({ at, rest, label }: { at: number; rest: number; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const goal = useRef(rest);
  const wake = useRef(() => {});
  const [shapeName, setShapeName] = useState<"wide" | "tall" | null>(null);
  const [near, setNear] = useState(false);
  const [film, setFilm] = useState<{ from: string; url: string } | null>(null);
  const [ready, setReady] = useState<string | null>(null);
  /** Set once a saved copy turned out to be broken, to fetch the film again past the cache. */
  const [broken, setBroken] = useState(false);

  const shape = shapes[shapeName ?? "wide"];
  const playing = film !== null && ready === film.url && film.from === shape.src;
  const step = Math.min(3, Math.floor(at));

  useEffect(() => {
    goal.current = rest;
    wake.current();
  }, [rest]);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const size = new ResizeObserver(() => node.clientWidth > 0 && setShapeName(node.clientWidth > node.clientHeight ? "wide" : "tall"));
    size.observe(node);
    const view = new IntersectionObserver((entries) => setNear(entries[entries.length - 1].isIntersecting), { rootMargin: "100% 0px" });
    view.observe(node);
    return () => {
      size.disconnect();
      view.disconnect();
    };
  }, []);

  // Held in memory, so that moving through it never waits for the network
  const wanted = near && shapeName !== null;
  useEffect(() => {
    if (!wanted || film?.from === shape.src) return;
    const line = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (line?.saveData || /2g|3g/.test(line?.effectiveType ?? "") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stop = new AbortController();
    // The page itself comes first
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((done) => window.addEventListener("load", done, { once: true }));
    loaded
      .then(() => fetch(shape.src, { signal: stop.signal, priority: "low", cache: broken ? "reload" : "default" }))
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(`Film answered ${response.status}`))))
      .then((blob) => setFilm({ from: shape.src, url: URL.createObjectURL(blob) }))
      .catch((error) => stop.signal.aborted || console.warn("Film unavailable, showing stills", error));
    return () => stop.abort();
  }, [wanted, shape.src, film, broken]);
  useEffect(() => () => {
    if (film) URL.revokeObjectURL(film.url);
  }, [film]);

  useEffect(() => {
    const player = video.current;
    const surface = canvas.current;
    const context = surface?.getContext("2d", { alpha: false });
    if (!playing || !player || !surface || !context) return;
    surface.width = player.videoWidth;
    surface.height = player.videoHeight;
    let shown = picture(goal.current);
    let before = 0;
    let request = 0;
    let settled = 0;
    let fresh = true;

    const tick = (now: number) => {
      const dt = before ? Math.min(0.05, (now - before) / 1000) : 1 / 60;
      before = now;
      const target = picture(goal.current);
      const left = target - shown;
      const pace = Math.max(SLOWEST * dt, Math.abs(left) * (1 - Math.exp(-6 * dt)));
      shown = Math.abs(left) <= pace ? target : shown + Math.sign(left) * pace;

      const time = (Math.round(shown) + 0.5) / RATE;
      const due = Math.abs(player.currentTime - time) > 0.4 / RATE;
      // One jump at a time, or a slow phone never gets to draw any of them
      if (due && !player.seeking) player.currentTime = time;

      // Each picture melts into the next instead of replacing it
      settled = due || player.seeking || shown !== target ? 0 : settled + dt;
      const done = settled > 0.25;
      context.globalAlpha = fresh || done ? 1 : 1 - Math.exp(-dt / 0.035);
      context.drawImage(player, 0, 0);
      fresh = false;
      request = done ? 0 : requestAnimationFrame(tick);
      if (done) before = 0;
    };
    wake.current = () => {
      settled = 0;
      request ||= requestAnimationFrame(tick);
    };
    wake.current();
    return () => {
      cancelAnimationFrame(request);
      wake.current = () => {};
    };
  }, [playing]);

  const fit = `absolute inset-0 size-full object-cover ${shapeName === "wide" ? "object-left" : "object-center"}`;
  return (
    <div ref={host} role="img" aria-label={label} data-film={playing ? "ready" : "stills"} className="absolute inset-0 overflow-clip bg-cocoa">
      {wanted &&
        !playing &&
        // Only the first is in view before the scroll begins
        shape.stills.slice(0, at > 0 ? 4 : 1).map((still, i) => (
          <Image key={still.src} src={still} alt="" sizes={shapeName === "wide" ? "(max-width: 1023px) 150vw, 100vw" : "100vw"} className={`${fit} transition-opacity duration-300 ease-route ${i === step ? "opacity-100" : "opacity-0"}`} />
        ))}
      {film?.from === shape.src && (
        <>
          <video ref={video} key={film.url} src={film.url} muted playsInline preload="auto" disablePictureInPicture tabIndex={-1} aria-hidden="true" onLoadedData={() => setReady(film.url)}
            onError={() => {
              if (broken) return;
              setBroken(true);
              setFilm(null);
            }} className={`${fit} opacity-0`} />
          <canvas ref={canvas} aria-hidden="true" className={`${fit} ${playing ? "" : "invisible"}`} />
        </>
      )}
    </div>
  );
}
