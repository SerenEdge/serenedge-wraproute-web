"use client";

import { useId, useState } from "react";
import type { VehicleName } from "@/lib/campaign";
import { vehicleTypes } from "@/lib/site";
import { AppScreen, Choice, Confirmation, primaryButton } from "./shared";

const areas = ["Colombo", "Kandy", "Galle"];

type RegisterScreenProps = { vehicle: VehicleName; onVehicle: (vehicle: VehicleName) => void; onDone?: () => void };

export function RegisterScreen({ vehicle, onVehicle, onDone }: RegisterScreenProps) {
  const id = useId();
  const [area, setArea] = useState(areas[0]);
  const [sent, setSent] = useState(false);

  if (sent) {
    return <Confirmation title="Vehicle added" detail={`${vehicle}, mostly in ${area}. We check it and set up your account.`} onDone={onDone} onReset={() => setSent(false)} resetLabel="Edit details" />;
  }

  return (
    <AppScreen
      title="Register your vehicle"
      footer={
        <button type="button" className={primaryButton} onClick={() => setSent(true)}>
          Add vehicle
        </button>
      }
    >
      <fieldset data-spot="vehicle" className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] max-lg:text-sm font-semibold text-secondary">What do you drive?</legend>
        {vehicleTypes.map((type) => (
          <Choice key={type} name={`${id}-vehicle`} value={type} checked={type === vehicle} onSelect={(value) => onVehicle(value as VehicleName)} className="px-3 py-3 text-[15px] font-semibold">
            {type}
          </Choice>
        ))}
      </fieldset>
      <fieldset data-spot="area" className="mt-2">
        <legend className="mb-2 text-[13px] max-lg:text-sm font-semibold text-secondary">Where do you usually drive?</legend>
        <div className="grid grid-cols-3 gap-2">
          {areas.map((name) => (
            <Choice key={name} name={`${id}-area`} value={name} checked={name === area} onSelect={setArea} className="py-2.5 text-center text-[13px] max-lg:text-sm font-semibold">
              {name}
            </Choice>
          ))}
        </div>
      </fieldset>
    </AppScreen>
  );
}
