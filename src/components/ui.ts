/** Shared class strings so buttons, headings and layout stay consistent. */

export const container = "mx-auto max-w-[1288px] px-6";

export const buttonBase =
  "inline-block rounded-xl border-2 font-bold no-underline transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]";

export const buttonVariants = {
  yellow: "border-ink bg-yellow text-ink hover:bg-yellow-hover",
  ink: "border-ink bg-ink text-white hover:bg-ink-hover",
  white: "border-ink bg-white text-ink hover:bg-kerb",
};

export const heading =
  "font-display text-[clamp(36px,4vw,52px)] font-extrabold leading-[1.02] tracking-[-0.02em]";

export const heroHeading =
  "font-display text-[clamp(44px,5.6vw,76px)] font-extrabold leading-[0.98] tracking-[-0.03em]";

export const segmentGroup = "flex gap-1 rounded-[14px] border-2 border-ink p-1";

export function segment(active: boolean) {
  return `rounded-[9px] font-bold transition-colors duration-150 ${
    active ? "bg-ink text-white" : "bg-transparent text-ink"
  }`;
}
