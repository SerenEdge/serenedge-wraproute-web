import Image from "next/image";
import type { ReactNode } from "react";
import tukSide from "@/assets/tuk-side.webp";
import { Reveal } from "../motion/reveal";
import { Section } from "../section";
import { heading } from "../ui";
import { ColomboMap } from "./colombo-map";

/** 1. The brief, on paper. */
function Brief() {
  return (
    <div className="w-60 -rotate-3 rounded-md bg-foam p-6 shadow-[0_18px_40px_-16px_rgb(10_43_39/0.4)]">
      <p className="font-display text-xl font-medium">Coffee launch</p>
      <dl className="mt-4 flex flex-col gap-3 text-sm">
        {[["Areas", "Kollupitiya, Borella"], ["Vehicles", "24 tuk-tuks"], ["For", "12 weeks"]].map(([term, detail]) => (
          <div key={term} className="border-b border-dashed border-ink/25 pb-2">
            <dt className="text-xs text-muted">{term}</dt>
            <dd className="font-medium">{detail}</dd>
          </div>
        ))}
      </dl>
      <svg viewBox="0 0 120 30" aria-hidden="true" className="mt-4 w-24 text-lagoon">
        <path d="M4 20c8-16 14-16 12-4s8 6 12-4 10-6 8 2 8 6 14 0 12-2 16 0 20 2 46-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** 2. The printed vinyl coming off its roll, with cutting marks. */
function Vinyl() {
  return (
    <svg viewBox="0 0 300 250" aria-hidden="true" className="w-[290px] drop-shadow-[0_16px_20px_rgb(10_43_39/0.22)]">
      <path d="M34 48 H262 V232 H34 Z" fill="var(--color-coral)" />
      <g fill="var(--color-ink)">
        <path d="M262 232 V72 A160 160 0 0 0 102 232 Z" opacity="0.07" />
        <path d="M262 232 V122 A110 110 0 0 0 152 232 Z" opacity="0.08" />
        <path d="M262 232 V172 A60 60 0 0 0 202 232 Z" opacity="0.1" />
      </g>
      <text x="148" y="140" textAnchor="middle" fontSize="32" fontWeight="600" fill="var(--color-ink)" className="font-display">Kalu Coffee</text>
      <text x="148" y="166" textAnchor="middle" fontSize="16" fontWeight="500" fill="var(--color-ink)" className="font-display">Brewed in Kandy</text>
      <path d="M70 84 H226 Q238 84 240 96 L250 204 Q251 216 238 216 H58 Q45 216 46 204 L56 96 Q58 84 70 84 Z" fill="none" stroke="var(--color-foam)" strokeWidth="1.5" strokeDasharray="6 5" />
      <rect x="22" y="22" width="252" height="44" rx="22" fill="#d9583b" />
      <rect x="22" y="22" width="252" height="16" rx="8" fill="#f7937b" opacity="0.7" />
      <ellipse cx="274" cy="44" rx="11" ry="22" fill="#e9dccb" />
      <ellipse cx="274" cy="44" rx="5" ry="11" fill="#9b8468" />
    </svg>
  );
}

/** 3. The real thing. */
function Carried() {
  return <Image src={tukSide} quality={90} alt="" sizes="360px" className="w-[320px] max-w-none" />;
}

/** 4. The proof that comes back each week. */
function Proof() {
  return (
    <div className="w-60 rotate-2 rounded-md bg-foam p-3 shadow-[0_18px_40px_-16px_rgb(10_43_39/0.4)]">
      <ColomboMap className="h-40 w-full rounded-sm">
        <path d="M150 384 L168 300 L262 286 L276 214 L392 196 L404 118 L520 104" fill="none" stroke="var(--color-coral)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="520" cy="104" r="16" fill="var(--color-coral)" />
      </ColomboMap>
      <dl className="grid grid-cols-2 gap-3 px-2 pb-2 pt-4">
        {[["In your areas", "1,184 h"], ["Driven", "6,420 km"]].map(([term, detail]) => (
          <div key={term}>
            <dt className="text-xs text-muted">{term}</dt>
            <dd className="font-display text-xl font-medium">{detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const steps: { title: string; body: string; object: ReactNode }[] = [
  { title: "Tell us the brief", body: "What you are promoting, which areas and for how long.", object: <Brief /> },
  { title: "We design the wrap", body: "Sized for each vehicle, from a tuk-tuk tent to a full bus.", object: <Vinyl /> },
  { title: "Drivers carry it", body: "Drivers who cover your areas pick it in our app. We fit it at our bay.", object: <Carried /> },
  { title: "You get the proof", body: "A weekly map of routes, hours in your areas and distance driven.", object: <Proof /> },
];

/** Four objects on one road: paper, vinyl, vehicle, report. */
export function BrandsHowItWorks() {
  return (
    <Section id="how" containerClassName="gap-8">
      <h2 className={heading}>How a campaign works for your brand</h2>
      <ol className="relative grid flex-1 gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-4 xl:grid-rows-[1fr_auto_auto]">
        <div aria-hidden="true" className="absolute inset-x-[-50vw] row-start-2 hidden h-16 items-center bg-lagoon xl:flex">
          <span className="w-full border-t-4 border-dashed border-coral" />
        </div>
        {steps.map((step, index) => (
          <li key={step.title} className="relative flex flex-col items-center xl:row-span-3 xl:grid xl:grid-rows-subgrid xl:items-stretch">
            <Reveal delay={index * 60} className="flex w-full xl:min-h-64 items-end justify-center overflow-hidden pt-4 xl:overflow-visible">
              <div aria-hidden="true" className={index === 2 ? "xl:-mb-10" : "pb-6"}>{step.object}</div>
            </Reveal>
            <div aria-hidden="true" className="hidden items-center justify-center xl:flex xl:h-16">
              {index !== 2 && <span className="size-5 rounded-full border-4 border-coral bg-lagoon" />}
            </div>
            <div className="flex w-full max-w-72 flex-col gap-2 pt-4 xl:mx-auto xl:pt-6">
              <h3 className="font-display text-2xl font-medium">
                <span className="text-coral-text">{index + 1}</span> {step.title}
              </h3>
              <p className="leading-relaxed text-secondary">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
