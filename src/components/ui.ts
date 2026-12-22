/** Shared class strings so buttons, headings and layout stay consistent. */

export const container = "mx-auto max-w-[1328px] px-5 sm:px-6";

export const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-2xl border-2 font-bold no-underline transition-[color,background-color,border-color,transform] duration-150 ease-route active:scale-[0.98] disabled:pointer-events-none disabled:border-sand disabled:bg-sand disabled:text-clay";

export const buttonVariants = {
  /** The one red button on a screen. Never on a red surface. */
  red: "border-tuk-red bg-tuk-red text-paper hover:border-deep-red hover:bg-deep-red",
  /** The main action everywhere else, red surfaces included. */
  cocoa: "border-cocoa bg-cocoa text-cream hover:border-clay hover:bg-clay",
  /** Second action on cream and paper. */
  outline: "border-cocoa bg-transparent text-cocoa hover:bg-sand",
  /** Second action on red. */
  outlineOnRed: "border-paper bg-transparent text-paper hover:bg-deep-red",
};

export const heading = "font-display text-[clamp(32px,4vw,56px)] leading-[0.98] tracking-[-0.045em] text-balance";

export const heroHeading = "font-display text-[clamp(38px,5.6vw,84px)] leading-[0.94] tracking-[-0.05em] text-balance";

/** Titles inside sections and cards. */
export const title = "font-display leading-[1.05] tracking-[-0.03em]";

export const lede = "text-lg leading-normal";

export const card = "on-light rounded-2xl bg-paper text-cocoa";

export const segmentGroup = "on-light flex gap-1 rounded-2xl border-2 border-cocoa bg-paper p-1 text-cocoa";

export function segment(active: boolean) {
  return `rounded-[10px] font-bold transition-colors duration-150 ${active ? "bg-cocoa text-cream" : "bg-transparent text-cocoa hover:bg-sand"}`;
}

export const tag = "rounded-[10px] px-3 py-1 font-display tracking-[-0.02em]";
