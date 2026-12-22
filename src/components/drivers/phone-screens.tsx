import type { ReactNode } from "react";

/* Static illustrations of the driver app, so nothing inside is interactive. */

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex h-[590px] w-[290px] flex-col overflow-hidden rounded-[42px] border-10 border-ink bg-white text-ink">
      {children}
    </div>
  );
}

const screenTitle = "font-display text-[22px] font-extrabold";
const primary = "rounded-xl border-2 border-ink bg-yellow p-3.5 text-center text-base font-bold";

export function PhotoCheckScreen() {
  const corner = "absolute size-[22px] border-ink";
  return (
    <div className="flex flex-col gap-3.5 px-4 pb-4 pt-[30px]">
      <span className={screenTitle}>Quick photo check</span>
      <span className="text-sm leading-[1.45] text-asphalt">Your vehicle has been in one place for a while. Send a photo of it with the sticker showing.</span>
      <div className="relative flex h-[230px] items-center justify-center rounded-[14px] bg-kerb">
        <span aria-hidden="true" className={`${corner} left-3 top-3 rounded-tl border-l-3 border-t-3`} />
        <span aria-hidden="true" className={`${corner} right-3 top-3 rounded-tr border-r-3 border-t-3`} />
        <span aria-hidden="true" className={`${corner} bottom-3 left-3 rounded-bl border-b-3 border-l-3`} />
        <span aria-hidden="true" className={`${corner} bottom-3 right-3 rounded-br border-b-3 border-r-3`} />
        <span className="max-w-40 text-center text-sm font-semibold text-asphalt">Fit the whole vehicle and the ad in the frame</span>
      </div>
      <span className="text-[13px] text-asphalt">Send it once you have stopped somewhere safe.</span>
      <span className={primary}>Take photo</span>
    </div>
  );
}

const campaigns = [
  { brand: "Kalu Coffee", art: "bg-[#3b2416] text-[#f3e6d2]", spec: "Rear panel · 12 weeks", area: "Colombo 03 to 08 · 6 of 24 left", action: "Reserve sticker", highlight: true },
  { brand: "Nila Mobile", art: "bg-[#0f4c5c] text-[#e3f1f4]", spec: "Side panels · 8 weeks", area: "Kandy and Peradeniya · 11 of 30 left", action: "See details", highlight: false },
];

export function CampaignScreen() {
  return (
    <>
      <div className="flex flex-col gap-2.5 px-4 pb-3 pt-[30px]">
        <span className={screenTitle}>Pick a campaign</span>
        <div className="flex flex-wrap gap-1.5 text-[13px] font-bold">
          <span className="rounded-lg bg-ink px-2.5 py-[5px] text-white">Three-wheeler</span>
          <span className="rounded-lg border-2 border-ink px-2.5 py-[5px]">Colombo</span>
        </div>
      </div>
      <div className="flex flex-col gap-3 px-3">
        {campaigns.map((item) => (
          <div key={item.brand} className="flex flex-col gap-2 rounded-2xl border-2 border-ink p-2">
            <div className={`flex h-[84px] items-center justify-center rounded-[10px] text-xl font-bold ${item.art}`}>{item.brand}</div>
            <div className="flex flex-col gap-0.5 px-1">
              <span className="text-[15px] font-bold">{item.spec}</span>
              <span className="text-[13px] text-asphalt">{item.area}</span>
            </div>
            <span className={`mx-1 mb-1 self-start rounded-[10px] border-2 border-ink px-3.5 py-2 text-sm font-bold ${item.highlight ? "bg-yellow" : ""}`}>{item.action}</span>
          </div>
        ))}
      </div>
    </>
  );
}

const slots = [
  { day: "Mon", time: "9:00" },
  { day: "Mon", time: "11:00", selected: true },
  { day: "Tue", time: "9:00" },
  { day: "Tue", time: "11:00", taken: true },
  { day: "Wed", time: "9:00" },
  { day: "Wed", time: "14:00" },
];

export function FittingScreen() {
  return (
    <div className="flex flex-col gap-3.5 px-4 pb-4 pt-[30px]">
      <span className={screenTitle}>Book your fitting</span>
      <div className="flex h-[110px] flex-col items-center justify-center gap-0.5 rounded-[14px] bg-[#3b2416] text-[#f3e6d2]">
        <span className="text-xl font-bold">Kalu Coffee</span>
        <span className="text-xs text-[#d9c3a3]">Rear panel sticker</span>
      </div>
      <span className="text-sm font-bold">WrapRoute bay, Rajagiriya</span>
      <div className="grid grid-cols-3 gap-1.5 text-center text-sm font-bold">
        {slots.map((slot) => (
          <span
            key={`${slot.day} ${slot.time}`}
            className={`rounded-[10px] border-2 py-2.5 ${slot.selected ? "border-ink bg-ink text-white" : slot.taken ? "border-[#cfcfc9] text-[#8a8a84]" : "border-ink"}`}
          >
            {slot.day}
            <br />
            {slot.time}
          </span>
        ))}
      </div>
      <span className="text-[13px] text-asphalt">Fitting takes about an hour. Removal at the end is done by us too.</span>
      <span className={primary}>Confirm Mon 11:00</span>
    </div>
  );
}

export function DrivingScreen() {
  return (
    <>
      <svg width="270" height="300" viewBox="0 0 270 300" aria-hidden="true" className="block shrink-0">
        <rect width="270" height="300" fill="#F3F3F0" />
        <g stroke="#ffffff" strokeWidth="12" fill="none" strokeLinecap="round">
          <path d="M0 80 H270" />
          <path d="M0 200 H270" />
          <path d="M60 0 V300" />
          <path d="M170 0 V300" />
          <path d="M240 0 V300" />
        </g>
        <path d="M60 290 L 60 200 L 170 200 L 170 80 L 240 80" fill="none" stroke="#141414" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="240" cy="80" r="9" fill="#FFC20E" stroke="#141414" strokeWidth="3" />
      </svg>
      <div className="flex flex-col gap-2.5 px-4 py-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[17px] font-bold">On the road</span>
          <span className="rounded-lg border-2 border-ink bg-yellow px-2 py-1 text-xs font-bold">Rush hour</span>
        </div>
        <div className="flex gap-2">
          {[
            ["Counted today", "4 h 20 m"],
            ["This week", "23 h"],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-1 flex-col gap-0.5 rounded-xl bg-kerb px-3 py-2">
              <span className="text-xs text-asphalt">{label}</span>
              <span className="font-display text-xl font-extrabold">{value}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between rounded-xl border-2 border-ink px-3 py-2">
          <span className="text-sm font-bold">Location</span>
          <span aria-hidden="true" className="relative h-[26px] w-11 rounded-[13px] bg-ink">
            <span className="absolute right-[3px] top-[3px] size-5 rounded-full bg-yellow" />
          </span>
        </div>
        <span className="text-xs leading-[1.4] text-asphalt">Switch it off any time. Hours with location off are not counted.</span>
      </div>
    </>
  );
}
