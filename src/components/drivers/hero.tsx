"use client";

import { useMemo, useState } from "react";
import laptop from "@/assets/hero-drivers-laptop.webp";
import tablet from "@/assets/hero-drivers-tablet.webp";
import tall from "@/assets/hero-drivers-tall.webp";
import wide from "@/assets/hero-drivers-wide.webp";
import { sampleBrands } from "@/lib/campaign";
import type { Companion } from "@/three/scenes/handset";
import { PhoneStage } from "../scene/phone-stage";
import { DrivingScreen } from "../phone/screens/driving";
import { Section } from "../section";
import { buttonBase, buttonVariants, heroHeading, lede } from "../ui";

const parked: Companion = { kind: "tuk", coverage: "full", art: sampleBrands.kalu, side: -1, turn: -2.55, route: true };

const poster = { tall, tablet, laptop, wide, focus: "70% 50%" };

export function DriversHero() {
  const [tracking, setTracking] = useState(true);
  const vehicle = useMemo<Companion>(() => ({ ...parked, tracking }), [tracking]);

  return (
    <Section
      label="Overview"
      tone="red"
      containerClassName="pointer-events-none max-lg:flex-none flat:flex-1 flat:py-4"
      backdrop={
        <PhoneStage poster={poster} label="The WrapRoute app during a drive, next to a wrapped tuk-tuk on the coast road. Drag the phone to turn it" angle={-0.56} vehicle={vehicle} className="relative min-h-[420px] flex-1 max-lg:order-last md:min-h-[560px] flat:absolute flat:inset-0 flat:min-h-0 lg:absolute lg:inset-0 lg:min-h-0">
          {() => <DrivingScreen on={tracking} onTracking={setTracking} />}
        </PhoneStage>
      }
    >
      <div className="flex min-w-0 max-w-[560px] flex-1 flex-col justify-center gap-4 md:max-lg:max-w-[600px] flat:max-w-[400px] flat:justify-start flat:gap-3 lg:gap-6 lg:max-xl:max-w-[420px] lg:pb-44 [&_a]:pointer-events-auto">
        <h1 className={`${heroHeading} flat:text-[30px]! lg:text-[clamp(46px,4.9vw,76px)]!`}>Earn extra from the roads you already drive</h1>
        <p className={`${lede} max-w-[31rem] max-lg:leading-normal flat:text-base lg:text-xl`}>
          Pick a brand you like in the WrapRoute app, get the sticker fitted at our bay, and switch tracking on when you drive. You are paid for every hour it is on.
        </p>
        <div className="flex flex-wrap gap-2 pt-2 sm:gap-3 flat:pt-0">
          <a href="#contact" className={`${buttonBase} ${buttonVariants.cocoa} h-14 px-4 text-lg max-sm:text-base sm:px-6`}>Register my vehicle</a>
          <a href="#how" className={`${buttonBase} ${buttonVariants.outlineOnRed} flat:bg-tuk-red! h-14 px-4 text-lg max-sm:text-base sm:px-6`}>How it works</a>
        </div>
      </div>
    </Section>
  );
}
