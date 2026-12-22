"use client";

import { useState, useSyncExternalStore } from "react";
import { Stage } from "../scene/stage";
import { Section } from "../section";
import { buttonBase, buttonVariants, heroHeading, lede } from "../ui";

const load = () => import("@/three/scenes/city-drive").then((module) => module.cityDrive);

const QUERY = "(prefers-reduced-motion: reduce)";
function subscribe(onChange: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function BrandsHero() {
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true);
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reduced;

  return (
    <Section
      label="Overview"
      tone="lagoon"
      containerClassName="lg:pb-6"
      backdrop={
        <div className="relative h-[52svh] max-lg:order-last lg:absolute lg:inset-0 lg:h-auto">
          <Stage load={load} state={{ playing }} label="A wrapped tuk-tuk driving through a model of Colombo, leaving its route behind it as a coral line" className="size-full" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-b from-lagoon via-transparent via-20% to-transparent lg:bg-linear-to-r lg:via-lagoon/90 lg:via-40% lg:to-transparent lg:to-62%" />
          <button
            type="button"
            onClick={() => setChoice(!playing)}
            className="absolute bottom-6 right-6 flex h-10 items-center gap-2 rounded-[10px] bg-lagoon-deep px-4 text-sm font-medium text-on-dark transition-colors duration-150 hover:bg-lagoon-raised lg:bottom-28"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="currentColor">
              {playing ? <path d="M2 1h3v10H2z M7 1h3v10H7z" /> : <path d="M2 1l9 5-9 5z" />}
            </svg>
            {playing ? "Pause the drive" : "Play the drive"}
          </button>
        </div>
      }
    >
      <div className="pointer-events-none flex max-w-[620px] flex-1 flex-col justify-center gap-6 lg:pb-8 [&_a]:pointer-events-auto">
        <h1 className={heroHeading}>Your ad on Sri Lanka&apos;s streets, with proof it was seen</h1>
        <p className={`${lede} max-w-[31rem] text-on-dark-secondary lg:text-xl`}>
          We design your wrap, put it on tuk-tuks, buses, vans and cars that already drive your areas, and send you a map of every route.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <a href="#contact" className={`${buttonBase} ${buttonVariants.coral} h-12 px-6`}>Plan a campaign</a>
          <a href="#reports" className={`${buttonBase} ${buttonVariants.ghostDark} h-12 px-6`}>See a sample report</a>
        </div>
      </div>
      <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-2 text-[15px] text-on-dark-secondary lg:mt-0 lg:w-fit lg:rounded-xl lg:bg-lagoon-deep lg:px-6 lg:py-4">
        <li><span className="font-semibold text-on-dark">1.2 million</span> three-wheelers registered in Sri Lanka in 2025</li>
        <li>Every route logged by GPS</li>
        <li>Designed, printed and fitted by our team</li>
      </ul>
    </Section>
  );
}
