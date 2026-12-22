"use client";

import { useId, useState } from "react";
import { campaigns, wrapFor, wraps, type WrapId, type VehicleName } from "@/lib/campaign";
import { Logo } from "../../logo";
import { AppScreen, Choice, Confirmation, primaryButton } from "./shared";

type CampaignScreenProps = { vehicle: VehicleName; wrap: WrapId; onWrap: (wrap: WrapId) => void; onDone?: () => void };

export function CampaignScreen({ vehicle, wrap, onWrap, onDone }: CampaignScreenProps) {
  const id = useId();
  const [reserved, setReserved] = useState(false);
  const chosen = campaigns.find((item) => item.id === wrap) ?? campaigns[0];

  if (reserved) {
    return <Confirmation title="Sticker reserved" detail={`${chosen.name}, ${wrapFor(wrap, vehicle).name.toLowerCase()} for ${chosen.weeks} weeks. Next, book a time to have it fitted.`} onDone={onDone} onReset={() => setReserved(false)} resetLabel="Choose another" />;
  }

  return (
    <AppScreen
      title="Pick a campaign"
      footer={
        <button type="button" className={primaryButton} onClick={() => setReserved(true)}>
          Reserve {chosen.name}
        </button>
      }
    >
      <fieldset data-spot="list" className="flex flex-col gap-2">
        <legend className="sr-only">Campaigns for your vehicle</legend>
        {campaigns.map((item) => {
          return (
            <Choice key={item.id} name={`${id}-campaign`} value={item.id} checked={item.id === wrap} onSelect={(value) => onWrap(value as WrapId)} className="p-2">
              <span className="flex h-14 items-center justify-center rounded-lg border-t-8" style={{ background: wraps[item.id].fill, borderColor: wraps[item.id].stripe }}>
                <Logo on={item.id} width={132} />
              </span>
              <span data-spot={item.id === wrap ? "terms" : undefined} className="mt-2 block rounded-md px-1">
                <span className="block text-sm font-bold">{item.name}</span>
                <span className="block text-xs max-lg:text-sm">{wrapFor(item.id, vehicle).name} · {item.weeks} weeks</span>
                <span className="block text-xs max-lg:text-sm">{item.area}</span>
              </span>
            </Choice>
          );
        })}
      </fieldset>
    </AppScreen>
  );
}
