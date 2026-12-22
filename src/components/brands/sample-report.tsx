"use client";

import Image from "next/image";
import { useState } from "react";
import checkOne from "@/assets/check-1.webp";
import checkTwo from "@/assets/check-2.webp";
import checkThree from "@/assets/check-3.webp";
import map from "@/assets/report-map.svg";
import { coverage, reportMap } from "@/lib/report-coverage";
import { Section } from "../section";
import { card, heading, lede, title } from "../ui";

/* Invented sample figures. The days add up to the week: 1,184 hours and 6,420 km. */
const days = [
  { day: "Mon", hours: 188, km: 1040, split: [82, 64, 42] },
  { day: "Tue", hours: 196, km: 1085, split: [80, 72, 44] },
  { day: "Wed", hours: 192, km: 1020, split: [90, 58, 44] },
  { day: "Thu", hours: 204, km: 1110, split: [86, 74, 44] },
  { day: "Fri", hours: 226, km: 1165, split: [99, 80, 47] },
  { day: "Sat", hours: 178, km: 1000, split: [71, 52, 55] },
];
const busiest = Math.max(...days.map((item) => item.hours));

const areas = ["Kollupitiya", "Borella", "Bambalapitiya"];

/** Names on the map, in its own units. The campaign's areas are set stronger than the rest. */
const places = [
  { name: "Kollupitiya", x: 507, y: 262, booked: true },
  { name: "Borella", x: 1187, y: 200, booked: true },
  { name: "Bambalapitiya", x: 690, y: 640, booked: true },
  { name: "Cinnamon Gardens", x: 880, y: 372 },
  { name: "Narahenpita", x: 1215, y: 640 },
];

/** How a street is drawn for the number of times the campaign's vehicles passed that day. */
const bands = [
  { passes: "1 to 3", color: "color-mix(in srgb, var(--color-tuk-red) 45%, var(--color-paper))", width: 5 },
  { passes: "4 to 9", color: "var(--color-tuk-red)", width: 7 },
  { passes: "10 or more", color: "var(--color-deep-red)", width: 12 },
];

const photos = [
  { image: checkOne, at: "Mon 08:40" },
  { image: checkTwo, at: "Wed 14:10" },
  { image: checkThree, at: "Fri 17:55" },
];

/** The weekly report itself, laid out as the page a brand receives. */
export function SampleReport() {
  const [day, setDay] = useState(days[4]);

  return (
    <Section id="reports" tone="red" containerClassName="gap-5 lg:gap-8">
      <div className="grid items-end gap-3 lg:gap-4 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-12">
        <div className="flex flex-col gap-3">
          <h2 className={heading}>Know where your ad went</h2>
          <p className={`${lede}`}>Outdoor ads usually come with a guess. Ours come with a report.</p>
        </div>
        <p className="leading-normal">
          Drivers share their location only during a campaign and only with consent. You see areas and totals, never a driver&apos;s live position.
        </p>
      </div>

      <article aria-label="Sample weekly report" className={`${card} grid flex-1 overflow-hidden lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]`}>
        <div className="flex min-w-0 flex-col">
          <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-4 sm:px-6">
            <h3 className={`text-2xl ${title}`}>WrapRoute, Colombo launch</h3>
            <p className="text-clay">Sample report · week 3 of 12 · 24 vehicles</p>
          </header>
          <div role="img" aria-label={`Street map of Colombo, shaded by how often the campaign's vehicles passed on ${day.day}. Most of it is around Kollupitiya, Borella and Bambalapitiya`} className="relative min-h-64 flex-1 overflow-clip border-y border-sand md:min-h-96 flat:min-h-56 lg:min-h-64">
            <Image src={map} alt="" fill unoptimized className="object-cover" />
            <svg viewBox={`0 0 ${reportMap.width} ${reportMap.height}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full">
              <g key={day.day} fill="none" strokeLinecap="round" strokeLinejoin="round" className="day-fade">
                {coverage[day.day].map((d, index) => (
                  <path key={bands[index].passes} d={d} stroke={bands[index].color} strokeWidth={bands[index].width} />
                ))}
              </g>
              <g textAnchor="middle" stroke="var(--color-paper)" strokeWidth="9" strokeLinejoin="round" paintOrder="stroke">
                {places.map(({ name, x, y, booked }) => (
                  <text key={name} x={x} y={y} className={booked ? "fill-cocoa text-[50px] font-bold sm:text-[34px]" : "fill-clay text-[28px] font-medium max-sm:hidden"}>{name}</text>
                ))}
              </g>
            </svg>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 px-4 pt-3 text-clay sm:px-6">
          <dl aria-label="Passes on each street that day" className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <dt>Passes per street</dt>
            {bands.map((band) => (
              <dd key={band.passes} className="flex items-center gap-2">
                <span aria-hidden="true" className="w-6 rounded-full" style={{ background: band.color, height: band.width / 2 + 1 }} />
                {band.passes}
              </dd>
            ))}
          </dl>
          {/* The licence of the street data asks for this credit wherever the map is shown */}
          <a href="https://www.openstreetmap.org/copyright" className="text-sm underline-offset-4 hover:underline pointer-coarse:py-2">© OpenStreetMap</a>
          </div>
          <div role="group" aria-label="Hours in your areas by day. Choose a day" className="grid grid-cols-6 gap-2 px-4 pb-4 pt-1 sm:gap-5 sm:px-6">
            {days.map((item) => (
              <button key={item.day} type="button" aria-pressed={item === day} onClick={() => setDay(item)} className="group flex min-h-11 flex-col justify-end gap-2 pt-2 text-left text-clay transition-colors duration-150 hover:text-cocoa aria-pressed:text-cocoa">
                <span className="flex flex-wrap justify-between gap-x-2 leading-snug">
                  <span className="font-bold">{item.day}</span>
                  <span className="whitespace-nowrap">{item.hours} h</span>
                </span>
                <span aria-hidden="true" className="block h-1 w-full rounded-full bg-sand">
                  <span className={`block h-full rounded-full transition-colors duration-150 ${item === day ? "bg-tuk-red" : "bg-clay/45 group-hover:bg-clay"}`} style={{ width: `${(item.hours / busiest) * 100}%` }} />
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-5 border-t border-sand p-4 sm:p-6 md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:gap-x-8 flat:grid flat:grid-cols-2 lg:gap-5 lg:border-l lg:border-t-0">
          <div aria-live="polite" className="flex flex-col gap-4">
            <dl className="grid grid-cols-2 gap-4">
              {[[`Hours in your areas, ${day.day}`, `${day.hours}`], [`Distance, ${day.day}`, `${day.km.toLocaleString("en-US")} km`]].map(([term, detail]) => (
                <div key={term} className="flex flex-col-reverse justify-end gap-1">
                  <dt className="leading-snug text-clay">{term}</dt>
                  <dd className="whitespace-nowrap font-display text-[32px] leading-none lg:text-[40px] lg:max-xl:text-[30px] tracking-[-0.04em]">{detail}</dd>
                </div>
              ))}
            </dl>
            <table className="w-full text-left">
              <thead className="text-clay">
                <tr>
                  <th scope="col" className="pb-2 font-medium">Area</th>
                  <th scope="col" className="pb-2 text-right font-medium">Hours</th>
                  <th scope="col" className="w-20 pb-2 text-right font-medium">Share</th>
                </tr>
              </thead>
              <tbody>
                {areas.map((area, index) => (
                  <tr key={area} className="border-t border-sand">
                    <th scope="row" className="py-2 font-medium">{area}</th>
                    <td className="py-2 text-right font-bold">{day.split[index]}</td>
                    <td className="py-2 text-right">{Math.round((day.split[index] / day.hours) * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3">
            <h4 className={`text-2xl ${title}`}>Photo checks</h4>
            <ul className="grid grid-cols-3 gap-2">
              {photos.map((photo) => (
                <li key={photo.at} className="flex flex-col gap-1.5">
                  <Image src={photo.image} quality={90} alt="Sample photo of a wrapped tuk-tuk in the street" sizes="160px" className="aspect-square w-full rounded-lg object-cover" />
                  <span className="text-clay max-sm:tracking-tight">{photo.at}</span>
                </li>
              ))}
            </ul>
            <p className="leading-snug text-clay">Drivers send photos of the vehicle and ad at random times, so you know it is really out there.</p>
          </div>
          <p className="border-t border-sand pt-4 leading-snug text-clay md:max-lg:col-span-2 flat:col-span-2">
            <span className="font-bold text-cocoa">Weekly report.</span> A PDF you can forward to your team every week.
          </p>
        </div>
      </article>
    </Section>
  );
}
