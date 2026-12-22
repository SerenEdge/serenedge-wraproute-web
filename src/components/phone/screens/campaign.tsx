"use client";

import { useId, useState } from "react";
import { campaigns, sampleBrands, wrapFor, type BrandId, type VehicleName } from "@/lib/campaign";
import { AppScreen, Choice, Confirmation, primaryButton } from "./shared";

type CampaignScreenProps = { vehicle: VehicleName; brand: BrandId; onBrand: (brand: BrandId) => void; onDone?: () => void };

export function CampaignScreen({ vehicle, brand, onBrand, onDone }: CampaignScreenProps) {
  const id = useId();
  const [reserved, setReserved] = useState(false);
  const chosen = sampleBrands[brand];
  const weeks = campaigns.find((item) => item.id === brand)?.weeks;

  if (reserved) {
    return <Confirmation title="Sticker reserved" detail={`${chosen.brand}, ${wrapFor(brand, vehicle).name.toLowerCase()} for ${weeks} weeks. Next, book a time to have it fitted.`} onDone={onDone} onReset={() => setReserved(false)} resetLabel="Choose another" />;
  }

  return (
    <AppScreen
      title="Pick a campaign"
      footer={
        <button type="button" className={primaryButton} onClick={() => setReserved(true)}>
          Reserve {chosen.brand}
        </button>
      }
    >
      <fieldset data-spot="list" className="flex flex-col gap-2">
        <legend className="sr-only">Campaigns for your vehicle</legend>
        {campaigns.map((item) => {
          const art = sampleBrands[item.id];
          return (
            <Choice key={item.id} name={`${id}-campaign`} value={item.id} checked={item.id === brand} onSelect={(value) => onBrand(value as BrandId)} className="p-2">
              <span className="flex h-16 items-center justify-center rounded-lg font-display text-xl font-semibold" style={{ background: art.fill, color: art.text }}>{art.brand}</span>
              <span data-spot={item.id === brand ? "terms" : undefined} className="mt-2 block rounded-md px-1">
                <span className="block text-sm font-semibold">{wrapFor(item.id, vehicle).name} · {item.weeks} weeks</span>
                <span className="block text-xs max-lg:text-sm opacity-80">{item.area}</span>
              </span>
            </Choice>
          );
        })}
      </fieldset>
    </AppScreen>
  );
}
