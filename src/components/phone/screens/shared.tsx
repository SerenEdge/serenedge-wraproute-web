"use client";

import type { ReactNode } from "react";
import { LogoMark } from "../../logo";

/* Building blocks for the sample app screens. Nothing here talks to a network or a camera. */

const main =
  "flex min-h-11 w-full shrink-0 items-center justify-center rounded-xl px-3 text-base font-bold transition-[background-color,transform] duration-150 ease-route active:scale-[0.98]";

export const primaryButton = `${main} bg-tuk-red text-paper hover:bg-deep-red`;
export const quietButton = `${main} border-2 border-cocoa bg-transparent text-cocoa hover:bg-cream`;

/** Header, a scrolling middle and a pinned action, clear of the camera island and corners. */
export function AppScreen({ title, intro, footer, children }: { title: string; intro?: string; footer: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col on-light bg-paper pt-12 text-cocoa">
      <div className="flex flex-col gap-1 px-4 pb-1">
        <span className="flex items-center justify-between gap-2">
          <span className="font-display text-[21px] leading-tight tracking-[-0.04em]">{title}</span>
          <LogoMark on="paper" size={24} className="shrink-0" />
        </span>
        {intro && <span className="text-[13px] max-lg:text-sm leading-[1.45] text-clay">{intro}</span>}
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
      className={`relative block rounded-xl border-2 transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-cocoa ${
        disabled ? "border-sand bg-sand text-clay line-through" : checked ? "cursor-pointer border-cocoa bg-cocoa text-cream" : "cursor-pointer border-sand hover:bg-cream"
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
    <div className="flex h-full flex-col on-light bg-paper px-4 pb-6 pt-12 text-cocoa">
      <div ref={focusOnMount} tabIndex={-1} role="status" className="flex flex-1 flex-col items-center justify-center gap-3 text-center outline-none">
        <span className="flex size-16 items-center justify-center rounded-full bg-cocoa">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-cream)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5 10 17.5 19 7" />
          </svg>
        </span>
        <span className="font-display text-[23px] leading-tight tracking-[-0.035em]">{title}</span>
        <span className="max-w-56 text-sm leading-normal text-clay">{detail}</span>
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
