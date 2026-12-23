"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactNode,
} from "react";
import { sendEnquiry } from "@/app/actions";
import { driverVehicleOptions, trapField, type ContactState } from "@/lib/contact";
import { buttonBase, buttonVariants, title } from "./ui";

export type Audience = "brand" | "driver";

const control = "rounded-2xl border-2 border-cocoa bg-paper text-lg font-medium text-cocoa transition-colors duration-150 hover:bg-cream aria-invalid:border-deep-red";
const input = `${control} h-14 w-full px-4`;
const row = "grid gap-4 sm:grid-cols-2";

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-base font-semibold">
      {label}
      {children}
      {error && <span className="font-bold text-deep-red">{error}</span>}
    </label>
  );
}

const audiences: { key: Audience; label: string; detail: string }[] = [
  { key: "brand", label: "I'm a brand", detail: "I want to advertise on vehicles" },
  { key: "driver", label: "I drive a vehicle", detail: "I want to carry a campaign" },
];

const initial: ContactState = { status: "idle" };

const subscribe = () => () => {};

export function ContactForm({ defaultAudience }: { defaultAudience: Audience }) {
  const [audience, setAudience] = useState(defaultAudience);
  const [sentAs, setSentAs] = useState(defaultAudience);
  const [step, setStep] = useState<1 | 2>(1);
  const [state, formAction, pending] = useActionState(sendEnquiry, initial);
  // False on the server: without script both steps stay visible and the form still posts.
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const form = useRef<HTMLFormElement>(null);
  const moved = useRef(false);

  // A result only belongs to the audience that sent it.
  const current = sentAs === audience;
  const errors = (current && state.errors) || {};

  function goTo(next: 1 | 2) {
    moved.current = true;
    setStep(next);
  }

  useEffect(() => {
    if (!moved.current) return;
    const selector =
      step === 1 ? "input[type=radio]:checked" : "fieldset:not([hidden]) :is(input, select, textarea)";
    form.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("fieldset:not([hidden]) [aria-invalid]")?.focus();
  }, [state]);

  // Submitting by hand stops React from clearing the fields when validation fails.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 1) return goTo(2);
    const data = new FormData(event.currentTarget);
    setSentAs(audience);
    startTransition(() => formAction(data));
  }

  const invalid = (name: string) => ({ name, "aria-invalid": name in errors || undefined });
  const hiddenStep = (n: 1 | 2) => ready && step !== n;
  const hiddenFor = (key: Audience) => hiddenStep(2) || (ready && audience !== key);

  return (
    <form ref={form} action={formAction} onSubmit={onSubmit} noValidate className="flex min-w-0 flex-col justify-center gap-5 p-5 pb-8 md:p-10">
      <input type="text" name={trapField} hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />

      {ready && (
        <div className="flex items-center gap-3 text-base font-semibold text-clay">
          <span aria-live="polite">Step {step} of 2</span>
          <span aria-hidden="true" className="flex flex-1 gap-1">
            <span className="h-1.5 flex-1 rounded-full bg-tuk-red" />
            <span className={`h-1.5 flex-1 rounded-full transition-colors duration-150 ${step === 2 ? "bg-tuk-red" : "bg-sand"}`} />
          </span>
        </div>
      )}

      <fieldset hidden={hiddenStep(1)} className="flex flex-col gap-3">
        <legend className={`mb-4 text-3xl ${title}`}>Which one are you?</legend>
        {audiences.map((item) => (
          <label
            key={item.key}
            className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-sand p-4 transition-colors duration-150 hover:border-clay md:p-5 has-checked:border-cocoa has-checked:bg-cream"
          >
            <input
              type="radio"
              name="audience"
              value={item.key}
              checked={audience === item.key}
              onChange={() => setAudience(item.key)}
              className="size-6 shrink-0 appearance-none rounded-full border-2 border-clay bg-paper checked:border-[7px] checked:border-deep-red"
            />
            <span className="flex flex-col gap-0.5">
              <span className="text-lg font-bold leading-snug">{item.label}</span>
              <span className="text-base text-clay">{item.detail}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset hidden={hiddenFor("brand")} className="flex flex-col gap-4">
        <legend className="sr-only">Your campaign</legend>
        <div className={row}>
          <Field label="Company" error={errors.company}>
            <input type="text" autoComplete="organization" className={input} {...invalid("company")} />
          </Field>
          <Field label="Your name" error={errors.name}>
            <input type="text" autoComplete="name" className={input} {...invalid("name")} />
          </Field>
        </div>
        <div className={row}>
          <Field label="Work email" error={errors.email}>
            <input type="email" inputMode="email" autoCapitalize="none" autoComplete="email" className={input} {...invalid("email")} />
          </Field>
          <Field label="Phone" error={errors.phone}>
            <input type="tel" inputMode="tel" autoComplete="tel" className={input} {...invalid("phone")} />
          </Field>
        </div>
        <Field label="What are you promoting, and where" error={errors.brief}>
          <textarea rows={3} maxLength={2000} data-lenis-prevent className={`${control} w-full resize-y px-4 py-3`} {...invalid("brief")} />
        </Field>
      </fieldset>

      <fieldset hidden={hiddenFor("driver")} className="flex flex-col gap-4">
        <legend className="sr-only">Your vehicle</legend>
        <div className={row}>
          <Field label="Your name" error={errors["driver-name"]}>
            <input type="text" autoComplete="name" className={input} {...invalid("driver-name")} />
          </Field>
          <Field label="Phone" error={errors["driver-phone"]}>
            <input type="tel" inputMode="tel" autoComplete="tel" className={input} {...invalid("driver-phone")} />
          </Field>
        </div>
        <div className={row}>
          <Field label="Vehicle" error={errors.vehicle}>
            <select className={input} {...invalid("vehicle")}>
              {driverVehicleOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </Field>
          <Field label="Where you usually drive" error={errors.area}>
            <input type="text" autoComplete="address-level2" placeholder="Colombo, Kandy, Galle" className={input} {...invalid("area")} />
          </Field>
        </div>
        <Field label="Email (optional)" error={errors["driver-email"]}>
          <input type="email" inputMode="email" autoCapitalize="none" autoComplete="email" className={input} {...invalid("driver-email")} />
        </Field>
        <div className="flex flex-col gap-1">
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input type="checkbox" className="size-6 accent-deep-red" {...invalid("consent")} />
            WrapRoute can call me about campaigns
          </label>
          {errors.consent && <span className="text-base font-bold text-deep-red">Tick this so we can call you back</span>}
        </div>
      </fieldset>

      {/* Separate keys so the Continue button is never reused as the submit button mid-click. */}
      <div className="flex flex-wrap gap-3">
        {hiddenStep(2) ? (
          <button key="next" type="button" onClick={() => goTo(2)} className={`${buttonBase} ${buttonVariants.red} h-14 px-8 text-lg`}>
            Continue
          </button>
        ) : (
          <>
            <button key="send" type="submit" disabled={pending} className={`${buttonBase} ${buttonVariants.red} h-14 px-6 text-lg`}>
              {pending ? "Sending…" : audience === "brand" ? "Send to our team" : ready ? "Register my vehicle" : "Send"}
            </button>
            {ready && (
              <button key="back" type="button" disabled={pending} onClick={() => goTo(1)} className={`${buttonBase} ${buttonVariants.outline} h-14 px-6 text-lg`}>
                Back
              </button>
            )}
          </>
        )}
      </div>
      <p role="status" className={`font-semibold empty:-mt-5 ${state.status === "error" ? "text-deep-red" : "text-cocoa"}`}>
        {current && step === 2 ? state.message : ""}
      </p>
    </form>
  );
}
