"use client";

import { useId, useState } from "react";
import { sampleBrands, wrapFor, type BrandId, type VehicleName } from "@/lib/campaign";
import { AppScreen, Choice, Confirmation, primaryButton } from "./shared";

const slots = [
  { value: "Mon 9:00" },
  { value: "Mon 11:00" },
  { value: "Tue 9:00" },
  { value: "Tue 11:00", taken: true },
  { value: "Wed 9:00" },
  { value: "Wed 14:00" },
];

type FittingScreenProps = { vehicle: VehicleName; brand: BrandId; onDone?: () => void };

export function FittingScreen({ vehicle, brand, onDone }: FittingScreenProps) {
  const art = sampleBrands[brand];
  const id = useId();
  const [slot, setSlot] = useState("Mon 11:00");
  const [booked, setBooked] = useState(false);

  if (booked) {
    return <Confirmation title="Fitting booked" detail={`${slot} at the WrapRoute bay, Rajagiriya. Allow about an hour.`} onDone={onDone} onReset={() => setBooked(false)} resetLabel="Change time" />;
  }

  return (
    <AppScreen
      title="Book your fitting"
      footer={
        <button type="button" className={primaryButton} onClick={() => setBooked(true)}>
          Confirm {slot}
        </button>
      }
    >
      <div className="flex h-24 shrink-0 flex-col items-center justify-center rounded-xl" style={{ background: art.fill, color: art.text }}>
        <span className="font-display text-xl tracking-[-0.03em]">{art.brand}</span>
        <span className="text-xs max-lg:text-sm">{wrapFor(brand, vehicle).name}</span>
      </div>
      <fieldset data-spot="slots">
        <legend className="mb-2 text-sm font-semibold">WrapRoute bay, Rajagiriya</legend>
        <div className="grid grid-cols-3 gap-2">
          {slots.map((item) => {
            const [day, time] = item.value.split(" ");
            return (
              <Choice key={item.value} name={`${id}-slot`} value={item.value} checked={item.value === slot} disabled={item.taken} onSelect={setSlot} className="py-2 text-center text-sm font-semibold">
                <span className="block">{day}</span>
                <span className="block">{time}</span>
                {item.taken && <span className="sr-only">Taken</span>}
              </Choice>
            );
          })}
        </div>
      </fieldset>
      <span data-spot="removal" className="rounded-md text-[13px] max-lg:text-sm leading-[1.45] text-clay">Removal at the end of the campaign is done by us too.</span>
    </AppScreen>
  );
}
