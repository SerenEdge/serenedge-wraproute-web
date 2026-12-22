import type { Artwork } from "@/three/kit";
import type { Coverage, VehicleKind } from "@/three/vehicles";
import type { vehicleTypes } from "./site";

/** Sample brands used across the site. None are real companies. */
export const sampleBrands = {
  kalu: { brand: "Kalu Coffee", line: "Brewed in Kandy", fill: "#f26a4b", text: "#10231f" },
  nila: { brand: "Nila Mobile", line: "Talk all day", fill: "#1d6394", text: "#f8fbf9" },
  sero: { brand: "Sero Fresh", line: "Picked this morning", fill: "#6b2d5c", text: "#f8fbf9" },
} satisfies Record<string, Artwork>;

export type BrandId = keyof typeof sampleBrands;
export type VehicleName = (typeof vehicleTypes)[number];

export const vehicleKinds: Record<VehicleName, VehicleKind> = { "Tuk-tuk": "tuk", Bus: "bus", Van: "van", Car: "car" };

/** Sample campaigns in the driver app. */
export const campaigns: { id: BrandId; weeks: number; area: string; full?: boolean }[] = [
  { id: "kalu", weeks: 12, area: "Colombo 03 to 08 · 6 of 24 left" },
  { id: "nila", weeks: 8, area: "Kandy and Peradeniya · 11 of 30 left" },
  { id: "sero", weeks: 6, area: "Galle and Unawatuna · 4 of 10 left", full: true },
];

/** What a campaign puts on a given vehicle: a tent or full body on tuk-tuks, side panels or a full wrap elsewhere. */
export function wrapFor(id: BrandId, vehicle: VehicleName): { coverage: Coverage; name: string } {
  const full = campaigns.find((item) => item.id === id)?.full;
  if (vehicle === "Tuk-tuk") return full ? { coverage: "full", name: "Full body wrap" } : { coverage: "tent", name: "Tent wrap" };
  return full ? { coverage: "full", name: "Full wrap" } : { coverage: "side", name: "Side panels" };
}
