"use client";

import type { ReactNode } from "react";

/* Building blocks for the sample app screens. Nothing here talks to a network or a camera. */

const main =
  "flex min-h-11 w-full shrink-0 items-center justify-center rounded-xl px-3 text-[15px] font-semibold transition-[background-color,transform] duration-150 ease-route active:scale-[0.98]";

export const primaryButton = `${main} bg-coral text-ink hover:bg-coral-hover`;
export const quietButton = `${main} border border-line bg-transparent text-ink hover:bg-mist`;

/** Header, a scrolling middle and a pinned action, clear of the camera island and corners. */
export function AppScreen({ title, intro, footer, children }: { title: string; intro?: string; footer: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col bg-foam pt-12 text-ink">
      <div className="flex flex-col gap-1 px-4 pb-1">
        <span className="font-display text-[22px] font-semibold leading-tight">{title}</span>
        {intro && <span className="text-[13px] max-lg:text-sm leading-[1.45] text-secondary">{intro}</span>}
      </div>
      {/* Lenis would hold the page still under this list, even when the list has nothing to scroll */}
      <div data-lenis-prevent className="overscroll-auto! flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-2 [scrollbar-width:none]">
        {children}
      </div>
      <div className="px-4 pb-6 pt-2">
        <div data-spot="action" className="flex flex-col gap-2">{footer}</div>
      </div>
    </div>
  );
}

type ChoiceProps = {
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  onSelect: (value: string) => void;
  className?: string;
  children: ReactNode;
};

/** A native radio drawn as a selectable tile. */
export function Choice({ name, value, checked, disabled, onSelect, className = "", children }: ChoiceProps) {
  return (
    <label
      className={`relative block rounded-xl border transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-ink ${
        disabled ? "border-line text-muted line-through" : checked ? "cursor-pointer border-lagoon bg-lagoon text-on-dark" : "cursor-pointer border-line hover:bg-mist"
      } ${className}`}
    >
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={() => onSelect(value)} className="sr-only" />
      {children}
    </label>
  );
}

function focusOnMount(node: HTMLDivElement | null) {
  node?.focus({ preventScroll: true });
}

type ConfirmationProps = {
  title: string;
  detail: string;
  onDone?: () => void;
  onReset: () => void;
  resetLabel: string;
};

/** What the app shows after the main action. "Continue" moves the demo on when there is a next step. */
export function Confirmation({ title, detail, onDone, onReset, resetLabel }: ConfirmationProps) {
  return (
    <div className="flex h-full flex-col bg-foam px-4 pb-6 pt-12 text-ink">
      <div ref={focusOnMount} tabIndex={-1} role="status" className="flex flex-1 flex-col items-center justify-center gap-3 text-center outline-none">
        <span className="flex size-16 items-center justify-center rounded-full bg-lagoon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-coral)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5 10 17.5 19 7" />
          </svg>
        </span>
        <span className="font-display text-[22px] font-semibold leading-tight">{title}</span>
        <span className="max-w-56 text-sm leading-normal text-secondary">{detail}</span>
      </div>
      <div className="flex flex-col gap-2">
        {onDone && (
          <button
            type="button"
            className={primaryButton}
            onClick={() => {
              onReset();
              onDone();
            }}
          >
            Continue
          </button>
        )}
        <button type="button" className={quietButton} onClick={onReset}>
          {resetLabel}
        </button>
      </div>
    </div>
  );
}
