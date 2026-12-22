"use client";

import { useState } from "react";
import { vehicleTypes } from "@/lib/site";
import { VehicleArt, type VehicleKind } from "../vehicle-art";
import { buttonBase, buttonVariants, container, heading, segment, segmentGroup } from "../ui";

type Vehicle = { kind: VehicleKind; blurb: string; spots: string; best: string };

const vehicles: Record<(typeof vehicleTypes)[number], Vehicle> = {
  "Three-wheeler": {
    kind: "tuk",
    blurb: "The vehicle everyone sees, in every town. Tuks stop often and sit in traffic, so people read the ad up close.",
    spots: "Rear panel, side panels or a full wrap",
    best: "Neighbourhood reach, everyday products, local launches",
  },
  "EV three-wheeler": {
    kind: "ev",
    blurb: "Newer electric tuks with smooth, flat panels and owners who like new things.",
    spots: "Rear panel, side panels or a full wrap",
    best: "Energy, tech and green campaigns",
  },
  "Rosa or mini bus": {
    kind: "rosa",
    blurb: "Staff, school and tour runs on the same routes every day, so you know who sees them.",
    spots: "Rear, side panels or a full wrap",
    best: "Office districts, schools, tourism",
  },
  "Route bus": {
    kind: "bus",
    blurb: "The biggest canvas on the road, on long city and intercity routes.",
    spots: "Rear, both sides or a full wrap",
    best: "Wide awareness and regional launches",
  },
  "Hire car or van": {
    kind: "car",
    blurb: "Ride-hailing cars and vans that cover the whole city, day and night.",
    spots: "Rear window, doors or a full wrap",
    best: "Apps, finance, city professionals",
  },
};

const coverages = [
  { name: "Rear panel", note: "The rear panel, shown in yellow, faces the traffic behind." },
  { name: "Side panels", note: "Side panels on both sides. One side shown." },
  { name: "Full wrap", note: "A full wrap covers the whole body in your design." },
] as const;

export function VehiclePicker() {
  const [name, setName] = useState<(typeof vehicleTypes)[number]>("Three-wheeler");
  const [coverage, setCoverage] = useState<(typeof coverages)[number]>(coverages[0]);
  const vehicle = vehicles[name];

  return (
    <section id="vehicles" className="border-y-2 border-ink bg-kerb">
      <div className={`${container} flex flex-col gap-8 py-24`}>
        <h2 className={heading}>Pick your vehicles</h2>
        <div role="group" aria-label="Vehicle type" className={`${segmentGroup} flex-wrap self-start bg-white`}>
          {vehicleTypes.map((type) => (
            <button key={type} type="button" aria-pressed={type === name} onClick={() => setName(type)} className={`${segment(type === name)} min-h-11 px-4 text-[15px]`}>
              {type}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-stretch gap-4">
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-5 rounded-3xl border-2 border-ink bg-white p-7">
            <h3 className="font-display text-[32px] font-extrabold tracking-[-0.01em]">{name}</h3>
            <p className="text-lg leading-normal text-asphalt">{vehicle.blurb}</p>
            <dl className="flex flex-col gap-4">
              {[
                ["Ad spots", vehicle.spots],
                ["Good for", vehicle.best],
              ].map(([term, detail]) => (
                <div key={term} className="flex flex-col gap-1">
                  <dt className="text-[15px] font-bold">{term}</dt>
                  <dd className="text-[17px] text-asphalt">{detail}</dd>
                </div>
              ))}
            </dl>
            <a href="#contact" className={`${buttonBase} ${buttonVariants.yellow} mt-auto self-start px-5 py-3 text-base`}>
              Plan on this vehicle
            </a>
          </div>
          <div className="flex min-w-0 flex-[1.8_1_480px] flex-col gap-4 rounded-3xl border-2 border-ink bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-lg font-bold">Where your ad goes</span>
              <div role="group" aria-label="Wrap size" className={segmentGroup}>
                {coverages.map((item) => (
                  <button key={item.name} type="button" aria-pressed={item === coverage} onClick={() => setCoverage(item)} className={`${segment(item === coverage)} min-h-10 px-4 text-[15px]`}>
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
            <div
              role="img"
              aria-label={`${name}, side view, with a ${coverage.name.toLowerCase()} for a sample brand`}
              className="flex justify-center rounded-2xl bg-kerb px-4 pb-3 pt-6"
            >
              <VehicleArt
                kind={vehicle.kind}
                body={coverage.name === "Full wrap" ? "#3b2416" : "#E4E4DF"}
                showRear={coverage.name === "Rear panel"}
                showSide={coverage.name !== "Rear panel"}
              />
            </div>
            <p className="text-[15px] text-asphalt">{coverage.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
