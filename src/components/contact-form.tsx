"use client";

import { startTransition, useActionState, useState, type FormEvent, type ReactNode } from "react";
import { sendEnquiry } from "@/app/actions";
import { driverVehicleOptions, type ContactState } from "@/lib/contact";
import { buttonBase, buttonVariants, segment, segmentGroup } from "./ui";

export type Audience = "brand" | "driver";

const control = "rounded-xl border-2 border-ink bg-white text-[17px] font-medium text-ink aria-invalid:border-red-700";
const input = `${control} min-h-[52px] px-3.5`;
const row = "flex flex-wrap gap-4";

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="flex flex-[1_1_220px] flex-col gap-1.5 text-[15px] font-semibold">
      {label}
      {children}
      {error && <span className="text-sm text-red-700">{error}</span>}
    </label>
  );
}

const audiences: { key: Audience; label: string }[] = [
  { key: "brand", label: "I'm a brand" },
  { key: "driver", label: "I drive a vehicle" },
];

const initial: ContactState = { status: "idle" };

export function ContactForm({ defaultAudience }: { defaultAudience: Audience }) {
  const [audience, setAudience] = useState(defaultAudience);
  const [state, formAction, pending] = useActionState(sendEnquiry, initial);
  const errors = state.errors ?? {};

  // Submitting by hand stops React from clearing the fields when validation fails.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  const invalid = (name: string) => ({ name, "aria-invalid": name in errors || undefined });

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex min-w-0 flex-[1.6_1_520px] flex-col gap-5 rounded-3xl border-2 border-ink bg-white p-8">
      <input type="hidden" name="audience" value={audience} />
      <div role="group" aria-label="I am" className={`${segmentGroup} self-start`}>
        {audiences.map((item) => (
          <button key={item.key} type="button" aria-pressed={item.key === audience} onClick={() => setAudience(item.key)} className={`${segment(item.key === audience)} min-h-11 px-[18px] text-base`}>
            {item.label}
          </button>
        ))}
      </div>

      {audience === "brand" ? (
        <>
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
              <input type="email" autoComplete="email" className={input} {...invalid("email")} />
            </Field>
            <Field label="Phone" error={errors.phone}>
              <input type="tel" autoComplete="tel" className={input} {...invalid("phone")} />
            </Field>
          </div>
          <div className={row}>
            <Field label="What are you promoting, and where" error={errors.brief}>
              <textarea rows={4} maxLength={2000} className={`${control} resize-y px-3.5 py-3`} {...invalid("brief")} />
            </Field>
          </div>
        </>
      ) : (
        <>
          <div className={row}>
            <Field label="Your name" error={errors["driver-name"]}>
              <input type="text" autoComplete="name" className={input} {...invalid("driver-name")} />
            </Field>
            <Field label="Phone" error={errors["driver-phone"]}>
              <input type="tel" autoComplete="tel" className={input} {...invalid("driver-phone")} />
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
              <input type="text" placeholder="Colombo, Kandy, Galle" className={input} {...invalid("area")} />
            </Field>
          </div>
          <div className="flex flex-col gap-1">
            <label className="flex min-h-11 items-center gap-3 text-base font-semibold">
              <input type="checkbox" className="size-[22px] accent-ink" {...invalid("consent")} />
              WrapRoute can call me about campaigns
            </label>
            {errors.consent && <span className="text-sm font-semibold text-red-700">Tick this so we can call you back</span>}
          </div>
        </>
      )}

      <button type="submit" disabled={pending} className={`${buttonBase} ${buttonVariants.ink} min-h-14 self-start px-7 text-lg disabled:opacity-60`}>
        {pending ? "Sending…" : audience === "brand" ? "Send to our team" : "Register my vehicle"}
      </button>
      <p role="status" className={`text-base font-semibold ${state.status === "error" ? "text-red-700" : "text-ink"}`}>
        {state.message}
      </p>
    </form>
  );
}
