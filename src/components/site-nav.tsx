"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "./logo";
import { findVisibleById } from "./motion/smooth-scroll";
import { buttonBase, buttonVariants, container, segment, segmentGroup } from "./ui";

type SiteNavProps = {
  audience: "brands" | "drivers";
  links: { href: `#${string}`; label: string }[];
  cta: string;
};

const audiences = [
  { key: "brands", href: "/", label: "For brands" },
  { key: "drivers", href: "/drivers", label: "For drivers" },
] as const;

/** The id of the section crossing the middle of the screen. */
function useActiveSection(ids: string) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const hash = `#${entry.target.id}`;
          if (entry.isIntersecting) setActive(hash);
          else setActive((current) => (current === hash ? null : current));
        }
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    for (const hash of ids.split(" ")) {
      const node = findVisibleById(hash.slice(1));
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

export function SiteNav({ audience, links, cta }: SiteNavProps) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection([...links.map((link) => link.href), "#contact"].join(" "));

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    // A tap outside the menu puts it away
    const onDown = (event: PointerEvent) => !(event.target as Element).closest("nav") && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const switcher = (
    <div role="group" aria-label="Who is this for" className={`${segmentGroup} w-fit max-md:w-full`}>
      {audiences.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          onClick={() => setOpen(false)}
          aria-current={item.key === audience ? "page" : undefined}
          className={`${segment(item.key === audience)} px-3 py-1 text-base inline-flex items-center max-lg:min-h-11 pointer-coarse:min-h-11 max-md:flex-1 max-md:justify-center`}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );

  const items = (className: string) =>
    links.map((link) => (
      <a
        key={link.href}
        href={link.href}
        onClick={() => setOpen(false)}
        aria-current={active === link.href ? "location" : undefined}
        className={`${className} font-semibold underline-offset-8 transition-colors duration-150 ${
          active === link.href ? "underline decoration-2" : "decoration-2 hover:underline"
        }`}
      >
        {link.label}
      </a>
    ));

  // The hero and the form have a main button of their own, so this one steps back
  const action = (
    <a href="#contact" onClick={() => setOpen(false)} className={`${buttonBase} ${(open ? active === "#contact" : active === null || active === "#contact") ? buttonVariants.outlineOnRed : buttonVariants.cocoa} h-11 rounded-xl! px-5 text-base max-lg:h-14! max-lg:rounded-2xl! max-lg:text-lg`}>
      {cta}
    </a>
  );

  return (
    <nav aria-label="Main" className="on-red sticky top-0 z-50 bg-tuk-red text-paper shadow-[inset_0_-1px_0_var(--color-deep-red)]">
      <div className={`${container} flex h-[var(--nav-height)] items-center gap-6`}>
        <Link href="/" className="flex min-h-11 items-center">
          <Logo on="red" width={152} />
        </Link>
        <div className="hidden md:block">{switcher}</div>
        <div className="ml-auto hidden items-center gap-1 lg:flex">
          {items("inline-flex items-center px-3 py-2 text-base pointer-coarse:min-h-11")}
          <span className="ml-2">{action}</span>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
          className="ml-auto flex size-11 items-center justify-center rounded-xl border-2 border-paper lg:hidden"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            {open ? <path d="M6 6 18 18M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full flex max-h-[calc(100svh-var(--nav-height))] flex-col gap-4 overflow-y-auto border-b border-deep-red bg-tuk-red px-5 pb-6 pt-2 sm:px-6 lg:hidden" data-lenis-prevent>
          <div className="md:hidden">{switcher}</div>
          <div className="flex flex-col gap-1">{items("flex min-h-11 items-center px-3 text-lg")}</div>
          {action}
        </div>
      )}
    </nav>
  );
}
