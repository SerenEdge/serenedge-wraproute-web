"use client";

import { useState, useSyncExternalStore } from "react";
import laptop from "@/assets/hero-brands-laptop.webp";
import tablet from "@/assets/hero-brands-tablet.webp";
import tall from "@/assets/hero-brands-tall.webp";
import wide from "@/assets/hero-brands-wide.webp";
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

const poster = { tall, tablet, laptop, wide, focus: "75% 50%" };

export function BrandsHero() {
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true);
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reduced;

  return (
    <Section
      label="Overview"
      containerClassName="max-lg:flex-none flat:flex-1 flat:py-6"
      tone="lagoon"
      backdrop={
        <div className="relative min-h-[380px] flex-1 max-lg:order-last md:min-h-[520px] flat:absolute flat:inset-0 flat:min-h-0 lg:absolute lg:inset-0 lg:min-h-0">
          <Stage load={load} poster={poster} state={{ playing }} label="A wrapped tuk-tuk driving north on the Colombo coast road, sea on one side and shops on the other, leaving its route behind it as a coral line" className="absolute! inset-0" />
          <button
            type="button"
            onClick={() => setChoice(!playing)}
            aria-label={playing ? "Pause the drive" : "Play the drive"}
            className="absolute bottom-4 right-4 lg:bottom-6 lg:right-6 flex size-11 items-center justify-center rounded-[10px] bg-lagoon-deep text-on-dark transition-colors duration-150 hover:bg-lagoon-raised"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="currentColor">
              {playing ? <path d="M2 1h3v10H2z M7 1h3v10H7z" /> : <path d="M2 1l9 5-9 5z" />}
            </svg>
          </button>
        </div>
      }
    >
      <div className="pointer-events-none flex max-w-[480px] flex-1 flex-col justify-center gap-4 lg:max-xl:justify-end md:max-lg:max-w-[600px] flat:max-w-[380px] flat:gap-3 lg:gap-6 lg:max-xl:max-w-[380px] [&_a]:pointer-events-auto">
        <h1 className={`${heroHeading} flat:text-[30px]! lg:text-[clamp(44px,4.2vw,64px)]! lg:max-xl:text-[42px]!`}>Your ad on Sri Lanka&apos;s streets, and a map of where it went</h1>
        <p className={`${lede} text-on-dark-secondary max-lg:leading-normal flat:text-base lg:text-xl lg:max-xl:text-lg`}>
          We design your wrap, put it on tuk-tuks, buses, vans and cars that already drive your areas, and log every route by GPS.
        </p>
        <div className="flex flex-wrap gap-2 pt-2 sm:gap-3 flat:pt-0">
          <a href="#contact" className={`${buttonBase} ${buttonVariants.coral} h-12 px-3.5 max-sm:text-[15px] sm:px-6`}>Plan a campaign</a>
          <a href="#reports" className={`${buttonBase} ${buttonVariants.ghostDark} h-12 px-3.5 max-sm:text-[15px] sm:px-6`}>See a sample report</a>
        </div>
      </div>
    </Section>
  );
}
