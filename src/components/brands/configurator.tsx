"use client";

import { useMemo, useState } from "react";
import { sampleBrands, type VehicleName } from "@/lib/campaign";
import { vehicleTypes } from "@/lib/site";
import type { TurntableState } from "@/three/scenes/turntable";
import { Stage } from "../scene/stage";
import { Section } from "../section";
import { buttonBase, buttonVariants, heading, segment, segmentGroup } from "../ui";

const load = () => import("@/three/scenes/turntable").then((module) => module.turntable);

type Coverage = Exclude<TurntableState["coverage"], "none">;
type Details = { kind: TurntableState["kind"]; blurb: string; best: string; coverages: Coverage[] };

const vehicles: Record<VehicleName, Details> = {
  "Tuk-tuk": {
    kind: "tuk",
    blurb: "Petrol and electric. They stop often and sit in traffic, so people read the ad up close. 1.2 million three-wheelers were registered in Sri Lanka in 2025.",
    best: "Neighbourhood reach, everyday products, local launches",
    coverages: ["tent", "full"],
  },
  Bus: {
    kind: "bus",
    blurb: "The biggest canvas on the road, on staff, school, tour and city routes that repeat every day.",
    best: "Wide awareness, office districts, tourism",
    coverages: ["rear", "side", "full"],
  },
  Van: {
    kind: "van",
    blurb: "Tall, flat sides on airport, hotel and long-distance runs.",
    best: "Travel, telecoms, regional launches",
    coverages: ["rear", "side", "full"],
  },
  Car: {
    kind: "car",
    blurb: "Hire cars that cover the whole city, day and night.",
    best: "Apps, finance, city professionals",
    coverages: ["rear", "side", "full"],
  },
};

const coverageNames: Record<Coverage, { name: string; note: string }> = {
  tent: { name: "Tent wrap", note: "The black tent becomes your ad" },
  rear: { name: "Rear panel", note: "Faces the traffic behind" },
  side: { name: "Side panels", note: "On both sides of the vehicle" },
  full: { name: "Full wrap", note: "The whole body in your design" },
};

/** On a tuk-tuk a full wrap covers the tent as well as the body. */
const describe = (kind: Details["kind"], id: Coverage) =>
  kind === "tuk" && id === "full" ? { name: "Full body wrap", note: "The tent and the whole body" } : coverageNames[id];

const colours = [
  { name: "Coral", fill: "#f26a4b", text: "#10231f" },
  { name: "Sea blue", fill: "#1d6394", text: "#f8fbf9" },
  { name: "Lagoon", fill: "#0e3b36", text: "#f8fbf9" },
  { name: "Plum", fill: "#6b2d5c", text: "#f8fbf9" },
  { name: "Leaf", fill: "#2f6b42", text: "#f8fbf9" },
];

/** The vehicle owns the whole section; the controls sit around it. */
export function Configurator() {
  const [name, setName] = useState<VehicleName>("Tuk-tuk");
  const [wanted, setWanted] = useState<Coverage>("full");
  const [colour, setColour] = useState(colours[0]);
  const vehicle = vehicles[name];
  const id = vehicle.coverages.includes(wanted) ? wanted : vehicle.coverages[0];
  const coverage = describe(vehicle.kind, id);
  const state = useMemo<TurntableState>(
    () => ({ kind: vehicle.kind, coverage: id, art: { ...sampleBrands.kalu, fill: colour.fill, text: colour.text } }),
    [vehicle.kind, id, colour],
  );

  return (
    <Section id="vehicles" tone="mist-deep" containerClassName="gap-4 flat:grid flat:grid-cols-2 flat:gap-x-6">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 flat:col-span-2">
        <h2 className={heading}>Pick your vehicles</h2>
        <div role="group" aria-label="Vehicle type" className={`${segmentGroup} max-sm:w-full`}>
          {vehicleTypes.map((type) => (
            <button key={type} type="button" aria-pressed={type === name} onClick={() => setName(type)} className={`${segment(type === name)} min-h-11 px-4 text-[15px] max-sm:flex-1 max-sm:px-2 lg:pointer-fine:min-h-10`}>
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="relative max-lg:contents lg:flex lg:min-h-[400px] lg:flex-1 lg:flex-col">
        <Stage
          load={load}
          state={state}
          draggable
          label={`3D ${name.toLowerCase()} with a ${coverage.name.toLowerCase()} in ${colour.name.toLowerCase()} for a sample brand. Drag to turn it`}
          className="fade-floor h-[270px] md:h-[440px] flat:row-span-2 flat:h-[260px] lg:-mx-6 lg:h-auto lg:min-h-[300px] lg:flex-1"
        />
        <div aria-live="polite" className="flex flex-col gap-2 max-lg:order-2 flat:col-start-2 lg:max-w-[16rem] lg:gap-3 lg:pointer-events-none lg:absolute lg:left-0 lg:top-4">
          <h3 className="font-display text-[28px] font-medium leading-tight">{name}</h3>
          <p className="leading-relaxed text-secondary">{vehicle.blurb}</p>
        </div>
        <dl className="grid grid-cols-2 gap-4 max-lg:order-2 flat:col-start-2 lg:flex lg:max-w-[15rem] lg:flex-col lg:pointer-events-none lg:absolute lg:right-0 lg:top-4">
          {[["Ad options", vehicle.coverages.map((item) => describe(vehicle.kind, item).name).join(", ")], ["Good for", vehicle.best]].map(([term, detail]) => (
            <div key={term} className="flex flex-col gap-1">
              <dt className="text-sm font-semibold">{term}</dt>
              <dd className="leading-normal text-secondary">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-2xl border border-line bg-foam p-4 max-lg:order-1 flat:col-start-2 flat:row-start-2 lg:gap-y-5 lg:px-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 max-sm:w-full">
          <div role="group" aria-label="Wrap size" className="flex gap-1 max-sm:w-full">
            {vehicle.coverages.map((item) => (
              <button key={item} type="button" aria-pressed={item === id} onClick={() => setWanted(item)} className={`${segment(item === id)} h-11 px-4 text-[15px] max-sm:flex-1 max-sm:px-1.5 flat:px-3 lg:pointer-fine:h-10`}>
                {describe(vehicle.kind, item).name}
              </button>
            ))}
          </div>
          <span aria-live="polite" className="text-[15px] text-secondary">{coverage.note}</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 max-sm:w-full">
          <div role="group" aria-label="Sample wrap colour" className="flex items-center gap-1 max-sm:w-full max-sm:justify-between">
            {colours.map((item) => (
              <button
                key={item.name}
                type="button"
                aria-label={item.name}
                aria-pressed={item === colour}
                onClick={() => setColour(item)}
                className={`flex size-11 items-center lg:pointer-fine:size-10 justify-center rounded-full border-2 transition-colors duration-150 ${item === colour ? "border-ink" : "border-transparent hover:border-ink/25"}`}
              >
                <span className="size-7 rounded-full" style={{ background: item.fill }} />
              </button>
            ))}
          </div>
          <a href="#contact" className={`${buttonBase} ${buttonVariants.coral} h-11 px-5 max-sm:h-12 max-sm:w-full`}>Plan on this vehicle</a>
        </div>
      </div>
    </Section>
  );
}
