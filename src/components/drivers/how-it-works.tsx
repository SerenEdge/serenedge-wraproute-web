"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Stage } from "../scene/stage";
import { Section } from "../section";
import { heading } from "../ui";

const load = () => import("@/three/scenes/sticker-bay").then((module) => module.stickerBay);

const steps = [
  { title: "Register your vehicle", body: "Tell us your vehicle and where you usually drive. We check it and set up your account." },
  { title: "Pick a campaign", body: "Brands that need your area show up in the app. Choose one you are happy to carry and reserve the sticker." },
  { title: "Get it fitted", body: "Book a time at our bay. Our team fits it with proper vinyl and removes it cleanly at the end." },
  { title: "Drive and earn", body: "Keep location on while you are out. Hours on the road count, and rush hours count more." },
];

/** One vehicle goes through all four steps. Plays through once, then the visitor is in charge. */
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
    <Section id="how" containerClassName="gap-4">
      <h2 className={heading}>Four steps, and you keep driving as usual</h2>
      <div ref={root} className="mx-[calc(50%-50vw)] flex flex-1 flex-col">
        <Stage load={load} state={state} draggable label={`A tuk-tuk at step ${step + 1}: ${steps[step].title}. Drag to turn it`} className="fade-floor min-h-[280px] flex-1 lg:min-h-[360px]" />
      </div>
      <ol className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-6">
        {steps.map((item, index) => {
          const current = index === step;
          return (
            <li key={item.title} className="relative flex">
              <span aria-hidden="true" className={`absolute inset-x-0 -top-px h-0.5 origin-left bg-coral transition-transform duration-500 ease-route max-lg:hidden ${index <= step ? "scale-x-100" : "scale-x-0"}`} />
              <button
                type="button"
                aria-current={current ? "step" : undefined}
                onClick={() => {
                  touched.current = true;
                  setStep(index);
                }}
                className="group flex w-full flex-col gap-1 py-4 text-left"
              >
                <span className={`font-display text-[22px] font-medium transition-colors duration-150 ${current ? "text-coral-text" : "text-ink group-hover:text-coral-text"}`}>
                  {index + 1} {item.title}
                </span>
                <span className="text-[15px] leading-relaxed text-secondary">{item.body}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
