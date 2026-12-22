import type { Metadata } from "next";
import { LogoMark } from "@/components/logo";
import { buttonBase, buttonVariants, segment, segmentGroup } from "@/components/ui";

export const metadata: Metadata = {
  title: "Brand kit",
  robots: { index: false },
};

const lockups = [
  { surface: "bg-white", inverted: false },
  { surface: "bg-ink text-white", inverted: false },
  { surface: "bg-yellow", inverted: true },
];

const colours = [
  { name: "Tuk yellow", swatch: "bg-yellow", use: "#FFC20E · heroes, main buttons, highlights", grow: "md:flex-[2]" },
  { name: "Road black", swatch: "bg-ink", use: "#141414 · text, outlines, dark sections", grow: "md:flex-[2]" },
  { name: "White", swatch: "bg-white", use: "#FFFFFF · page", grow: "md:flex-[1.4]" },
  { name: "Kerb grey", swatch: "bg-kerb", use: "#F3F3F0 · alternate sections", grow: "md:flex-[1.4]" },
  { name: "Asphalt", swatch: "bg-asphalt", use: "#4A4A46 · secondary text", grow: "md:flex-[1.4]" },
];

const title = "font-display text-[28px] font-extrabold";
const panel = "rounded-3xl border-2 border-ink p-7";
const sample = `${buttonBase} min-h-14 px-6 text-lg`;

export default function BrandKitPage() {
  return (
    <main className="mx-auto max-w-[1200px]">
      <header className="flex flex-wrap items-end justify-between gap-12 border-b-2 border-ink bg-yellow px-6 py-14 md:px-16">
        <div className="flex max-w-[640px] flex-col gap-4">
          <span className="text-base font-bold">WrapRoute brand kit</span>
          <h1 className="font-display text-[clamp(44px,6vw,72px)] font-extrabold leading-[0.95] tracking-[-0.03em]">Bold, clear and made for the street</h1>
          <p className="text-[19px] leading-normal">
            Tuk yellow, black and white. Heavy, friendly type. Thick outlines you could paint on a wall. Easy to read from a moving bus and easy to trust for a driver.
          </p>
        </div>
        <LogoMark size={120} inverted />
      </header>

      <div className="flex flex-col gap-10 px-6 py-12 md:px-16">
        <section aria-label="Logo" className="grid gap-4 md:grid-cols-3">
          {lockups.map((item) => (
            <div key={item.surface} className={`flex h-[180px] items-center justify-center gap-3 rounded-3xl border-2 border-ink ${item.surface}`}>
              <LogoMark size={44} inverted={item.inverted} />
              <span className="font-display text-4xl font-extrabold tracking-[-0.02em]">WrapRoute</span>
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-4">
          <h2 className={title}>Colour</h2>
          <div className="flex flex-col gap-4 md:flex-row">
            {colours.map((colour) => (
              <div key={colour.name} className={`flex flex-col gap-2 ${colour.grow}`}>
                <div className={`h-[120px] rounded-[20px] border-2 border-ink ${colour.swatch}`} />
                <span className="text-base font-bold">{colour.name}</span>
                <span className="text-sm text-asphalt">{colour.use}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className={`${panel} flex flex-col gap-3.5`}>
            <h2 className={title}>Type</h2>
            <p className="font-display text-[56px] font-extrabold leading-[0.98] tracking-[-0.03em]">Earn extra from your daily drive</p>
            <p className="text-lg leading-normal">Bricolage Grotesque 800 for headlines, 700 for titles. Figtree 500 to 700 for everything you read and tap. Nothing thin.</p>
            <div className="flex flex-wrap gap-6 border-t-2 border-ink pt-3.5 text-base font-bold">
              <span>Body 18 / 500</span>
              <span>Labels 15 / 700</span>
              <span>Buttons 18 / 700</span>
            </div>
          </div>
          <div className={`${panel} flex flex-col gap-[18px]`}>
            <h2 className={title}>Interface</h2>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={`${sample} ${buttonVariants.yellow}`}>Register my vehicle</button>
              <button type="button" className={`${sample} ${buttonVariants.ink}`}>Plan a campaign</button>
            </div>
            <div role="group" aria-label="Sample toggle" className={`${segmentGroup} self-start`}>
              <button type="button" className={`${segment(true)} min-h-11 px-[18px] text-base`}>For brands</button>
              <button type="button" className={`${segment(false)} min-h-11 px-[18px] text-base`}>For drivers</button>
            </div>
            <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
              Phone
              <input type="tel" placeholder="07X XXX XXXX" className="min-h-[52px] rounded-xl border-2 border-ink px-3.5 text-[17px]" />
            </label>
          </div>
        </section>

        <section className={`${panel} flex flex-wrap items-center gap-8 bg-kerb`}>
          <div className="flex flex-[1_1_320px] flex-col gap-2.5">
            <h2 className={title}>How it shows up</h2>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-[17px] leading-normal">
              <li>Brands page leads with yellow. Drivers page leads with black and a yellow word.</li>
              <li>2 px black outlines on cards, buttons and inputs. No shadows, no gradients.</li>
              <li>The route line with a yellow dot marks real routes only.</li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            {[
              ["For brands", "Proof it was seen", "bg-yellow", ""],
              ["For drivers", "Earn on your route", "bg-ink text-white", "text-yellow"],
            ].map(([label, line, surface, accent]) => (
              <div key={label} className={`flex h-[150px] w-[180px] flex-col justify-between rounded-[20px] border-2 border-ink p-4 ${surface}`}>
                <span className={`text-sm font-bold ${accent}`}>{label}</span>
                <span className="font-display text-2xl font-extrabold leading-none">{line}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
