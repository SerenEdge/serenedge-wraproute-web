"use client";

import { useState } from "react";
import { DrivingScreen } from "../phone/screens/driving";
import { PhoneStage } from "../scene/phone-stage";
import { Section } from "../section";
import { buttonBase, buttonVariants, heroHeading, lede } from "../ui";

/** The kit's road: in from the left edge, behind the phone and up to one dot. */
const ROAD = "M-3000 700H480A92 92 0 0 0 572 608V190";

export function DriversHero() {
  const [tracking, setTracking] = useState(true);

  return (
    <Section
      label="Overview"
      tone="cream"
      containerClassName="pointer-events-none max-lg:flex-none flat:flex-1 flat:py-4"
      backdrop={
        <div className={`relative h-[540px] max-lg:order-last md:h-[620px] flat:absolute flat:inset-y-0 flat:right-0 flat:h-auto flat:w-[46%] lg:absolute lg:inset-y-0 lg:right-[max(0px,50vw-720px)] lg:h-auto lg:w-[clamp(440px,46vw,720px)] ${tracking ? "" : "is-paused"}`}>
          <svg viewBox="0 0 660 836" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="absolute inset-0 size-full overflow-visible" fill="none">
            <path d={ROAD} strokeWidth="88" className={`transition-[stroke] duration-500 ease-route ${tracking ? "stroke-tuk-red" : "stroke-clay"}`} />
            <path d={ROAD} stroke="var(--color-cream)" strokeWidth="9" strokeDasharray="40 32" className="road-dash" />
            <circle cx="572" cy="176" r="62" fill="var(--color-cocoa)" />
          </svg>
          <PhoneStage label="The WrapRoute app during a drive. Drag the phone to turn it" angle={-0.32} className="absolute inset-y-[3%] left-0 w-[86%] lg:inset-y-[5%]">
            {() => <DrivingScreen on={tracking} onTracking={setTracking} />}
          </PhoneStage>
        </div>
      }
    >
      <div className="flex min-w-0 max-w-[600px] flex-1 flex-col justify-center gap-4 lg:max-w-[clamp(440px,44vw,620px)] lg:gap-7 lg:pb-40 flat:max-w-[50%] flat:justify-start flat:gap-3 [&_a]:pointer-events-auto">
        <h1 className={`${heroHeading} lg:text-[clamp(46px,5.4vw,84px)]! flat:text-[28px]!`}>Earn extra from the roads you already drive</h1>
        <p className={`${lede} max-w-[31rem] max-lg:leading-normal lg:text-xl lg:max-xl:text-lg flat:text-base`}>
          Pick a brand you like in the WrapRoute app, get the sticker fitted at our bay, and switch tracking on when you drive. You are paid for every hour it is on.
        </p>
        <div className="flex flex-wrap gap-2 pt-1 sm:gap-3 flat:pt-0">
          <a href="#contact" className={`${buttonBase} ${buttonVariants.cocoa} h-14 px-4 text-lg max-sm:text-base sm:px-6 flat:h-11 flat:px-4 flat:text-base`}>Register my vehicle</a>
          <a href="#how" className={`${buttonBase} ${buttonVariants.outline} bg-cream! h-14 px-4 text-lg hover:bg-sand! max-sm:text-base sm:px-6 flat:h-11 flat:px-4 flat:text-base`}>How it works</a>
        </div>
      </div>
    </Section>
  );
}
