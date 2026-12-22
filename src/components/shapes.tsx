/* The brand kit's shapes. One in a layout, two at most. */

/** The lifted bottom right corner of a card. The parent needs `relative` and rounded corners, and `under` is the surface below it. */
export function Peel({ under, className = "size-16" }: { under: "tuk-red" | "cream" | "paper"; className?: string }) {
  const color = `var(--color-${under})`;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={`pointer-events-none absolute -bottom-px -right-px ${className}`}>
      <path d="M0 100V26C0 10 10 0 26 0H100V100Z" fill={color} />
      <path d="M7 100V30C7 15 15 7 30 7H100L7 100Z" fill="var(--color-cocoa)" />
    </svg>
  );
}

const roads = {
  cream: { road: "var(--color-cocoa)", dash: "var(--color-cream)" },
  cocoa: { road: "var(--color-cream)", dash: "var(--color-cocoa)" },
};

/** A road that runs in from an edge and ends at one dot. `d` must start on that edge and turn in round corners. */
export function Road({ on, d, end, viewBox, className }: { on: keyof typeof roads; d: string; end: [number, number]; viewBox: string; className?: string }) {
  const { road, dash } = roads[on];
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMinYMid meet" aria-hidden="true" fill="none" className={`pointer-events-none ${className}`}>
      <path d={d} stroke={road} strokeWidth="42" />
      <path d={d} stroke={dash} strokeWidth="5" strokeDasharray="22 16" />
      <circle cx={end[0]} cy={end[1]} r="38" fill="var(--color-tuk-red)" />
    </svg>
  );
}
