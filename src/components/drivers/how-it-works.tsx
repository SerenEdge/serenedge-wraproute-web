"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Stage } from "../scene/stage";
import { Section } from "../section";
import { heading } from "../ui";

const load = () => import("@/three/scenes/sticker-bay").then((module) => module.stickerBay);

const steps = [
  { title: "Register your vehicle", body: "Petrol or electric tuk-tuk, bus, van or car. Tell us where you usually drive. We check it and set up your account." },
  { title: "Pick a campaign", body: "Brands that need your area show up in the app. Choose one you are happy to carry and reserve the sticker." },
  { title: "Get it fitted", body: "Book a time at our bay. Our team fits it with proper vinyl and removes it cleanly at the end." },
  { title: "Drive and earn", body: "Switch tracking on when you start and off when you stop. You are paid for tracked hours, and rush hours pay more." },
];

/** One vehicle goes through all four steps. Phones open one step at a time, so the scene stays in view. Plays through once, then the visitor is in charge. */
export function DriversHowItWorks() {
  const [step, setStep] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const state = useMemo(() => ({ step }), [step]);

  useEffect(() => {
    if (!root.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: number[] = [];
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        [1, 2, 3].forEach((next) => timers.push(window.setTimeout(() => !touched.current && setStep(next), next * 2400)));
      },
      { threshold: 0.6 },
    );
    seen.observe(root.current);
    return () => {
      seen.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <Section id="how" containerClassName="gap-4 flat:grid flat:grid-cols-2 flat:gap-x-6">
      <h2 className={`${heading} flat:col-span-2`}>Four steps, and you keep driving as usual</h2>
      <div ref={root} className="mx-[calc(50%-50vw)] flex flex-1 flex-col flat:mx-0">
        <Stage load={load} state={state} draggable label={`A tuk-tuk at step ${step + 1}: ${steps[step].title}. Drag to turn it`} className="fade-floor min-h-[260px] flex-1 md:min-h-[400px] flat:min-h-[230px] lg:min-h-[360px]" />
      </div>
      <ol className="grid border-t border-line sm:grid-cols-2 flat:grid-cols-1 lg:grid-cols-4 lg:gap-x-6">
        {steps.map((item, index) => {
          const current = index === step;
          return (
            <li key={item.title} className="relative flex max-sm:border-b max-sm:border-line flat:border-b flat:border-line">
              <span aria-hidden="true" className={`absolute inset-x-0 -top-px h-0.5 origin-left bg-coral transition-transform duration-500 ease-route max-lg:hidden ${index <= step ? "scale-x-100" : "scale-x-0"}`} />
              <button
                type="button"
                aria-current={current ? "step" : undefined}
                onClick={() => {
                  touched.current = true;
                  setStep(index);
                }}
                className="group flex w-full flex-col gap-1 py-3 text-left sm:py-4 flat:py-2.5"
              >
                <span className={`font-display text-[22px] font-medium flat:text-xl transition-colors duration-150 ${current ? "text-coral-text" : "text-ink group-hover:text-coral-text"}`}>
                  {index + 1} {item.title}
                </span>
                <span className={`text-base leading-normal text-secondary lg:text-[15px] lg:leading-relaxed ${current ? "max-sm:min-h-[4.5em]" : "max-sm:hidden flat:hidden"}`}>{item.body}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
