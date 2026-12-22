import { horizontal, icon } from "./logo-paths";

/** The background the logo stands on. Each one has its own version in the brand kit. */
export type LogoSurface = "red" | "cream" | "paper" | "cocoa";

const inks: Record<LogoSurface, { sticker: string; road?: string; peel: string; word: string }> = {
  red: { sticker: "var(--color-cream)", peel: "var(--color-cocoa)", word: "var(--color-cream)" },
  cream: { sticker: "var(--color-tuk-red)", peel: "var(--color-cocoa)", word: "var(--color-cocoa)" },
  paper: { sticker: "var(--color-tuk-red)", peel: "var(--color-cocoa)", word: "var(--color-cocoa)" },
  cocoa: { sticker: "var(--color-tuk-red)", road: "var(--color-cream)", peel: "var(--color-cream)", word: "var(--color-cream)" },
};

/** The full logo. Never narrower than 110px. */
export function Logo({ on, width = 152, className }: { on: LogoSurface; width?: number; className?: string }) {
  const ink = inks[on];
  return (
    <svg viewBox={horizontal.viewBox} width={width} height={(width * 112.2) / 634.22} role="img" aria-label="WrapRoute" className={className}>
      <path d={horizontal.sticker} fill={ink.sticker} />
      {ink.road && <path d={horizontal.road} fill={ink.road} />}
      <path d={horizontal.peel} fill={ink.peel} />
      <path d={horizontal.word} fill={ink.word} />
    </svg>
  );
}

/** The sticker on its own. Never smaller than 16px. */
export function LogoMark({ on, size = 32, className }: { on: LogoSurface; size?: number; className?: string }) {
  const ink = inks[on];
  return (
    <svg viewBox={icon.viewBox} width={size} height={size} aria-hidden="true" className={className}>
      <path d={icon.sticker} fill={ink.sticker} />
      {ink.road && <path d={icon.road} fill={ink.road} />}
      <path d={icon.peel} fill={ink.peel} />
    </svg>
  );
}
