/** Shared class strings so buttons, headings and layout stay consistent. */

export const container = "mx-auto max-w-[1328px] px-5 sm:px-6";

export const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-[10px] border font-semibold no-underline transition-[color,background-color,border-color,transform] duration-150 ease-route active:scale-[0.98]";

export const buttonVariants = {
  coral: "border-coral bg-coral text-ink hover:border-coral-hover hover:bg-coral-hover",
  ink: "border-ink bg-ink text-on-dark hover:bg-lagoon-raised",
  /** Secondary action on light surfaces. */
  ghost: "border-ink/25 bg-transparent text-ink hover:border-ink/50",
  /** Secondary action on lagoon surfaces. */
  ghostDark: "border-on-dark/30 bg-transparent text-on-dark hover:border-on-dark/60",
};

export const heading = "font-display text-[clamp(30px,3.9vw,52px)] font-medium leading-[1.04] tracking-[-0.02em] text-balance";

export const heroHeading = "font-display text-[clamp(36px,5.2vw,72px)] font-medium leading-[1.02] tracking-[-0.03em] text-balance";

export const lede = "text-lg leading-relaxed";

export const segmentGroup = "flex gap-1 rounded-[14px] border border-line bg-foam p-1 text-ink";

export function segment(active: boolean) {
  return `rounded-[10px] font-medium transition-colors duration-150 ${active ? "bg-lagoon text-on-dark" : "bg-transparent text-ink hover:bg-mist-deep"}`;
}
