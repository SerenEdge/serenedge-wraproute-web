"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/** Next keeps previous routes mounted but hidden, so ids can repeat: take the visible one. */
export function findVisibleById(id: string) {
  const matches = document.querySelectorAll<HTMLElement>(`[id="${CSS.escape(id)}"]`);
  return Array.from(matches).find((node) => node.getClientRects().length > 0) ?? null;
}

let current: Lenis | null = null;

/** Where the page will come to rest, known as soon as the wheel turns. */
export const restingScroll = () => (current?.isScrolling === "smooth" ? current.targetScroll : window.scrollY);

/** Glides back to the very top of the page, or jumps there when motion is reduced. */
export function scrollToTop() {
  if (current) current.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: "instant" });
}

export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;

    function sync() {
      lenis?.destroy();
      lenis = reduced.matches
        ? null
        : new Lenis({ autoRaf: true, allowNestedScroll: true, stopInertiaOnNavigate: true });
      current = lenis;
    }

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as Element).closest?.('a[href^="#"]');
      const hash = link?.getAttribute("href");
      if (!hash || hash.length < 2) return;
      const target = findVisibleById(decodeURIComponent(hash.slice(1)));
      if (!target) return;

      event.preventDefault();
      history.pushState(null, "", hash);
      target.focus({ preventScroll: true });
      // Both paths honour scroll-padding-top, so the sticky nav never covers the target.
      if (lenis) lenis.scrollTo(target);
      else target.scrollIntoView();
    }

    sync();
    reduced.addEventListener("change", sync);
    document.addEventListener("click", onClick);
    return () => {
      reduced.removeEventListener("change", sync);
      document.removeEventListener("click", onClick);
      lenis?.destroy();
      current = null;
    };
  }, []);

  return null;
}
