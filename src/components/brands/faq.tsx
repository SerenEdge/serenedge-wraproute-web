"use client";

import { useState } from "react";
import { Section } from "../section";
import { Road } from "../shapes";
import { heading } from "../ui";

const questions = [
  { q: "How do I know my ad was really out there?", a: "Every tracked drive is logged by GPS. Each week you get the routes, the hours in your areas and the distance driven, along with photos drivers take of the vehicle and ad at random times." },
  { q: "Can I choose where it is seen?", a: "Yes. You name the areas in your brief, and drivers who already work there carry the campaign." },
  { q: "What if a driver turns tracking off?", a: "Drivers can switch it off whenever they like. Those hours are not logged, so they never appear in your report, and the driver is not paid for them." },
  { q: "Can I follow a vehicle live?", a: "No. You see areas, routes and totals, never a driver's live position. Drivers share location only during a campaign and only with consent." },
  { q: "Who designs and fits the wrap?", a: "We do. Our team designs it, prints it, fits it at our bay and takes it off cleanly at the end." },
  { q: "How much of the vehicle can I cover?", a: "On a tuk-tuk, the tent or the whole body. On buses, vans and cars, the rear panel, both sides or everything." },
  { q: "What does a campaign cost?", a: "It depends on the vehicles, how much of them you cover and how long you run. Send us the brief and our team will call you back." },
];

/** An interview: questions on one side, the answer in full voice on the other. */
export function BrandsFaq() {
  const [open, setOpen] = useState(0);

  return (
    <Section id="faq" className="max-lg:min-h-0!" containerClassName="gap-6 lg:gap-10 lg:justify-center lg:gap-16" backdrop={<Road on="cream" viewBox="0 0 600 220" d="M600 40H400A52 52 0 0 0 348 92V120A52 52 0 0 1 296 172H60" end={[60, 172]} className="absolute bottom-12 right-0 hidden w-[41%] lg:block" />}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <h2 className={heading}>What brands ask us</h2>
        <p className="text-lg text-clay">
          Something else? <a href="#contact" className="pointer-coarse:-my-3 pointer-coarse:inline-block pointer-coarse:py-3 font-bold text-deep-red underline underline-offset-4">Ask our team</a>
        </p>
      </div>
      <ul className="relative flex flex-col lg:min-h-[480px] lg:w-[42%]">
        {questions.map((item, index) => {
          const current = index === open;
          return (
            <li key={item.q} className="border-t border-sand last:border-b lg:border-0 lg:last:border-0">
              <h3>
                <button
                  type="button"
                  id={`brand-q-${index}`}
                  aria-expanded={current}
                  aria-controls={`brand-a-${index}`}
                  onClick={() => setOpen(index)}
                  className={`flex min-h-14 w-full lg:min-h-[72px] items-center py-3 text-left font-display text-xl leading-tight tracking-[-0.02em] transition-colors duration-150 lg:text-[26px] ${current ? "text-cocoa" : "text-clay hover:text-cocoa"}`}
                >
                  <span className={`border-b-4 pb-0.5 transition-colors duration-150 ${current ? "border-tuk-red" : "border-transparent"}`}>{item.q}</span>
                </button>
              </h3>
              <p
                id={`brand-a-${index}`}
                role="region"
                aria-labelledby={`brand-q-${index}`}
                hidden={!current}
                className="max-w-[36rem] text-pretty pb-5 leading-relaxed sm:text-lg text-clay lg:absolute lg:left-[calc(100%/0.42*0.5)] lg:top-4 lg:w-[calc(100%/0.42*0.5)] lg:max-w-none lg:pb-0 lg:text-[clamp(26px,2.3vw,34px)] lg:font-semibold lg:leading-[1.3] lg:tracking-[-0.015em] lg:text-cocoa"
              >
                {item.a}
              </p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
