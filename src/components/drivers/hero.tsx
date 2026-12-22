"use client";

import { sampleBrands } from "@/lib/campaign";
import type { Companion } from "@/three/scenes/handset";
import { PhoneStage } from "../scene/phone-stage";
import { DrivingScreen } from "../phone/screens/driving";
import { Section } from "../section";
import { buttonBase, buttonVariants, heroHeading, lede } from "../ui";

const vehicle: Companion = { kind: "tuk", coverage: "full", art: sampleBrands.kalu, side: -1, turn: -2.55, route: true };

export function DriversHero() {
  return (
    <Section label="Overview" tone="lagoon" containerClassName="gap-6 max-lg:pb-0 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-0 lg:py-0">
      <div className="flex min-w-0 flex-col justify-center gap-6 lg:py-12">
        <h1 className={heroHeading}>Earn extra from the roads you already drive</h1>
        <p className={`${lede} max-w-[31rem] text-on-dark-secondary lg:text-xl`}>
          Pick a brand you like in the WrapRoute app, get the sticker fitted at our bay, and get paid for the hours you&apos;re out on the road.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <a href="#contact" className={`${buttonBase} ${buttonVariants.coral} h-12 px-6`}>Register my vehicle</a>
          <a href="#how" className={`${buttonBase} ${buttonVariants.ghostDark} h-12 px-6`}>How it works</a>
        </div>
        <p className="max-w-[31rem] text-[15px] leading-relaxed text-on-dark-muted">
          We work with petrol and electric tuk-tuks, buses, vans and cars
        </p>
      </div>
      <PhoneStage label="The WrapRoute app during a drive, next to a wrapped tuk-tuk. Drag the phone to turn it" angle={-0.56} vehicle={vehicle} className="relative h-[460px] min-w-0 max-lg:-mx-6 lg:-mr-12 lg:h-auto lg:min-h-[600px]">
        {() => <DrivingScreen />}
      </PhoneStage>
    </Section>
  );
}
