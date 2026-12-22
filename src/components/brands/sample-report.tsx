"use client";

import Image from "next/image";
import { useState } from "react";
import checkOne from "@/assets/check-1.webp";
import checkTwo from "@/assets/check-2.webp";
import checkThree from "@/assets/check-3.webp";
import { Section } from "../section";
import { heading, lede } from "../ui";
import { AreaLabel, ColomboMap } from "./colombo-map";

/* Invented sample figures. The days add up to the week: 1,184 hours and 6,420 km. */
const days = [
  { day: "Mon", hours: 188, km: 1040, split: [82, 64, 42], route: "M176 430L160 300L262 286L276 214L392 196L404 118L520 104" },
  { day: "Tue", hours: 196, km: 1085, split: [80, 72, 44], route: "M130 40L280 18L284 80L404 118L392 196L520 262L520 334" },
  { day: "Wed", hours: 192, km: 1020, split: [90, 58, 44], route: "M150 214L276 214L380 276L520 262L520 184L650 176" },
  { day: "Thu", hours: 204, km: 1110, split: [86, 74, 44], route: "M172 376L300 352L262 286L276 214L284 80L404 118L420 4" },
  { day: "Fri", hours: 226, km: 1165, split: [98, 80, 48], route: "M160 300L262 286L380 276L392 196L520 184L520 104L404 118L284 80L280 18" },
  { day: "Sat", hours: 178, km: 1000, split: [70, 52, 56], route: "M138 150L186 130M160 300L262 286L300 352L430 332L380 276L392 196" },
];
const busiest = Math.max(...days.map((item) => item.hours));

const areas = [
  { name: "Kollupitiya", x: 190, y: 246, zone: "M150 214L276 214L262 286L160 300Z" },
  { name: "Borella", x: 424, y: 156, zone: "M404 118L520 104L520 184L392 196Z" },
  { name: "Bambalapitiya", x: 184, y: 336, zone: "M160 300L262 286L300 352L172 376Z" },
];

const photos = [
  { image: checkOne, at: "Mon 08:40" },
  { image: checkTwo, at: "Wed 14:10" },
  { image: checkThree, at: "Fri 17:55" },
];

/** The weekly report itself, laid out as the page a brand receives. */
export function SampleReport() {
  const [day, setDay] = useState(days[4]);
  const most = Math.max(...day.split);

  return (
    <Section id="reports" tone="lagoon-deep" containerClassName="gap-5 lg:gap-8">
      <div className="grid items-end gap-3 lg:gap-4 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-12">
        <div className="flex flex-col gap-3">
          <h2 className={heading}>Know where your ad went</h2>
          <p className={`${lede} text-on-dark-secondary`}>Outdoor ads usually come with a guess. Ours come with a report.</p>
        </div>
        <p className="leading-normal text-on-dark-muted lg:text-[15px] lg:leading-relaxed">
          Drivers share their location only during a campaign and only with consent. You see areas and totals, never a driver&apos;s live position.
        </p>
      </div>

      <article aria-label="Sample weekly report" className="grid flex-1 overflow-hidden rounded-xl bg-foam text-ink lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col">
          <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-4 sm:px-6">
            <h3 className="font-display text-xl font-medium">Kalu Coffee, Colombo launch</h3>
            <p className="text-sm text-secondary">Sample report · week 3 of 12 · 24 vehicles</p>
          </header>
          <div role="img" aria-label={`Map of the streets driven on ${day.day}`} className="relative min-h-56 flex-1 md:min-h-96 flat:min-h-56 lg:min-h-72">
            <ColomboMap className="absolute inset-0 size-full">
              {areas.map((area, index) => (
                <path key={area.name} d={area.zone} fill="var(--color-coral)" className="transition-opacity duration-300" opacity={(day.split[index] / most) * 0.3} />
              ))}
              <path key={day.day} d={day.route} pathLength="1" strokeDasharray="1" className="route-draw" fill="none" stroke="var(--color-coral)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              {areas.map((area) => (
                <AreaLabel key={area.name} x={area.x} y={area.y}>{area.name}</AreaLabel>
              ))}
            </ColomboMap>
          </div>
          <div role="group" aria-label="Hours in your areas by day. Choose a day" className="grid grid-cols-6 gap-1 px-2 pb-3 pt-3 sm:gap-2 sm:px-6 lg:pb-4">
            {days.map((item) => (
              <button key={item.day} type="button" aria-pressed={item === day} onClick={() => setDay(item)} className="group flex flex-col gap-2 rounded-lg p-2 text-left transition-colors duration-150 hover:bg-mist aria-pressed:bg-mist">
                <span aria-hidden="true" className="flex h-12 items-end">
                  <span className={`w-full rounded-sm transition-colors duration-150 ${item === day ? "bg-coral" : "bg-ink/15 group-hover:bg-ink/25"}`} style={{ height: `${((item.hours - 120) / (busiest - 120)) * 100}%` }} />
                </span>
                <span className="flex flex-wrap justify-between gap-x-2 text-sm">
                  <span className="font-semibold">{item.day}</span>
                  <span className="whitespace-nowrap text-secondary max-sm:text-[13px]">{item.hours} h</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-5 border-t border-line p-4 sm:p-6 md:max-lg:grid md:max-lg:grid-cols-2 flat:grid flat:grid-cols-2 lg:gap-6 lg:border-l lg:border-t-0">
          <div aria-live="polite" className="flex flex-col gap-5">
            <dl className="grid grid-cols-2 gap-4">
              {[[`Hours in your areas, ${day.day}`, `${day.hours}`], [`Distance, ${day.day}`, `${day.km.toLocaleString("en-US")} km`]].map(([term, detail]) => (
                <div key={term} className="flex flex-col-reverse justify-end gap-1">
                  <dt className="text-sm text-secondary">{term}</dt>
                  <dd className="font-display text-[32px] font-medium leading-none tracking-[-0.02em]">{detail}</dd>
                </div>
              ))}
            </dl>
            <ul className="flex flex-col">
              {areas.map((area, index) => (
                <li key={area.name} className="flex justify-between border-t border-line py-2 text-[15px]">
                  {area.name}
                  <span className="font-semibold">{day.split[index]} h</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3">
            <h4 className="font-display text-xl font-medium">Photo checks</h4>
            <ul className="grid grid-cols-3 gap-2">
              {photos.map((photo) => (
                <li key={photo.at} className="flex flex-col gap-1.5">
                  <Image src={photo.image} quality={90} alt="Sample photo of a wrapped tuk-tuk in the street" sizes="160px" className="aspect-square w-full rounded-md object-cover" />
                  <span className="text-[13px] text-secondary">{photo.at}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm leading-normal text-secondary">Drivers send photos of the vehicle and ad at random times, so you know it is really out there.</p>
          </div>
          <p className="border-t border-line pt-4 text-sm text-secondary md:max-lg:col-span-2 flat:col-span-2">
            <span className="font-semibold text-ink">Weekly report.</span> A PDF you can forward to your team every week.
          </p>
        </div>
      </article>
    </Section>
  );
}
