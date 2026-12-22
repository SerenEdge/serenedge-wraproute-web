import type { Artwork } from "@/three/kit";
import type { Coverage, VehicleKind } from "@/three/vehicles";
import type { vehicleTypes } from "./site";

/** WrapRoute's own ads in the brand kit's colours. Each uses the logo version made for that colour. */
export const wraps = {
  red: { fill: "#d9231c", text: "#fff1d6", sticker: "#fff1d6", peel: "#2a1210", stripe: "#fff1d6", dot: "#2a1210" },
  cream: { fill: "#fff1d6", text: "#2a1210", sticker: "#d9231c", peel: "#2a1210", stripe: "#d9231c", dot: "#2a1210" },
  paper: { fill: "#fffbf2", text: "#2a1210", sticker: "#d9231c", peel: "#2a1210", stripe: "#2a1210", dot: "#d9231c" },
} satisfies Record<string, Artwork>;

export type WrapId = keyof typeof wraps;
export type VehicleName = (typeof vehicleTypes)[number];

export const vehicleKinds: Record<VehicleName, VehicleKind> = { "Tuk-tuk": "tuk", Bus: "bus", Van: "van", Car: "car" };

/** Sample campaigns in the driver app. */
export const campaigns: { id: WrapId; name: string; weeks: number; area: string; full?: boolean }[] = [
  { id: "red", name: "Colombo launch", weeks: 12, area: "Colombo 03 to 08 · 6 of 24 left" },
  { id: "cream", name: "Kandy launch", weeks: 8, area: "Kandy and Peradeniya · 11 of 30 left" },
  { id: "paper", name: "Galle launch", weeks: 6, area: "Galle and Unawatuna · 4 of 10 left", full: true },
];

/** What a campaign puts on a given vehicle: a tent or full body on tuk-tuks, side panels or a full wrap elsewhere. */
export function wrapFor(id: WrapId, vehicle: VehicleName): { coverage: Coverage; name: string } {
  const full = campaigns.find((item) => item.id === id)?.full;
  if (vehicle === "Tuk-tuk") return full ? { coverage: "full", name: "Full body wrap" } : { coverage: "tent", name: "Tent wrap" };
  return full ? { coverage: "full", name: "Full wrap" } : { coverage: "side", name: "Side panels" };
}
