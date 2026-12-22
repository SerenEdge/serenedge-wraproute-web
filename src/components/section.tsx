import type { ReactNode } from "react";
import { container } from "./ui";

export type Tone = "mist" | "mist-deep" | "lagoon" | "lagoon-deep" | "coral" | "none";

const tones: Record<Tone, string> = {
  mist: "bg-mist text-ink",
  "mist-deep": "bg-mist-deep text-ink",
  lagoon: "on-dark bg-lagoon text-on-dark",
  "lagoon-deep": "on-dark bg-lagoon-deep text-on-dark",
  coral: "bg-coral text-ink",
  none: "",
};

type SectionProps = {
  id?: string;
  tone?: Tone;
  label?: string;
  className?: string;
  containerClassName?: string;
  /** Full-bleed layer behind the content. */
  backdrop?: ReactNode;
  children: ReactNode;
};

/**
 * Fills one screen below the nav and grows if its content needs more.
 * The container stretches, so a section can hand spare height to its visual.
 */
export function Section({ id, tone = "mist", label, className = "", containerClassName = "", backdrop, children }: SectionProps) {
  return (
    <section id={id} data-section tabIndex={-1} aria-label={label} className={`relative flex min-h-[calc(100svh-var(--nav-height))] flex-col overflow-clip ${tones[tone]} ${className}`}>
      {backdrop}
      <div className={`${container} relative flex w-full flex-1 flex-col py-8 md:py-10 lg:py-12 ${containerClassName}`}>{children}</div>
    </section>
  );
}
