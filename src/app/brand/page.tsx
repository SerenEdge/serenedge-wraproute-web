import type { Metadata } from "next";
import { LogoMark } from "@/components/logo";
import { buttonBase, buttonVariants, segment, segmentGroup } from "@/components/ui";

export const metadata: Metadata = {
  title: "Brand kit",
  robots: { index: false },
};

const lockups = [
  { surface: "bg-foam text-ink", inverted: false },
  { surface: "bg-lagoon text-on-dark", inverted: false },
  { surface: "bg-coral text-ink", inverted: true },
];

const colours = [
  { name: "Lagoon", swatch: "bg-lagoon", use: "#0E3B36 · hero and dark sections", grow: "md:flex-[2]" },
  { name: "Mist", swatch: "bg-mist", use: "#EEF3F0 · page", grow: "md:flex-[2]" },
  { name: "Coral", swatch: "bg-coral", use: "#F26A4B · main buttons and the route line, with ink text", grow: "md:flex-[1.4]" },
  { name: "Ink", swatch: "bg-ink", use: "#10231F · text", grow: "md:flex-[1.4]" },
  { name: "Coral text", swatch: "bg-coral-text", use: "#AE3A20 · coral words on light", grow: "md:flex-[1.4]" },
];

const title = "font-display text-[28px] font-semibold";
const panel = "rounded-[20px] border border-line p-7";
const sample = `${buttonBase} h-12 px-6`;

export default function BrandKitPage() {
  return (
    <main className="mx-auto max-w-[1200px] px-6 py-6">
      <header className="on-dark flex flex-wrap items-end justify-between gap-12 rounded-[20px] bg-lagoon px-6 py-14 text-on-dark md:px-12">
        <div className="flex max-w-[640px] flex-col gap-4">
          <span className="text-base font-semibold text-on-dark-muted">WrapRoute brand kit</span>
          <h1 className="font-display text-[clamp(44px,6vw,72px)] font-semibold leading-none tracking-[-0.03em]">Clear on the road, easy to trust</h1>
          <p className="text-lg leading-relaxed text-on-dark-secondary">
            Lagoon, mist and coral, taken from the Colombo coast road. Friendly type, fine lines and one route that joins it all.
          </p>
        </div>
        <LogoMark size={120} />
      </header>

      <div className="flex flex-col gap-12 py-12">
        <section aria-label="Logo" className="grid gap-4 md:grid-cols-3">
          {lockups.map((item) => (
            <div key={item.surface} className={`flex h-[180px] items-center justify-center gap-3 rounded-[20px] border border-line ${item.surface}`}>
              <LogoMark size={44} inverted={item.inverted} />
              <span className="font-display text-4xl font-semibold tracking-[-0.02em]">WrapRoute</span>
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-4">
          <h2 className={title}>Colour</h2>
          <div className="flex flex-col gap-4 md:flex-row">
            {colours.map((colour) => (
              <div key={colour.name} className={`flex flex-col gap-2 ${colour.grow}`}>
                <div className={`h-[120px] rounded-[14px] border border-line ${colour.swatch}`} />
                <span className="font-semibold">{colour.name}</span>
                <span className="text-sm text-secondary">{colour.use}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className={`${panel} flex flex-col gap-4 bg-foam`}>
            <h2 className={title}>Type</h2>
            <p className="font-display text-[56px] font-semibold leading-none tracking-[-0.03em]">Earn extra from your daily drive</p>
            <p className="text-lg leading-relaxed">Bricolage Grotesque 600 for headlines and titles. Figtree 400 to 600 for everything you read and tap.</p>
            <div className="flex flex-wrap gap-6 border-t border-line pt-4 font-semibold">
              <span>Body 16 / 400</span>
              <span>Labels 14 / 600</span>
              <span>Buttons 16 / 600</span>
            </div>
          </div>
          <div className={`${panel} flex flex-col gap-5 bg-foam`}>
            <h2 className={title}>Interface</h2>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={`${sample} ${buttonVariants.coral}`}>Register my vehicle</button>
              <button type="button" className={`${sample} ${buttonVariants.ink}`}>Plan a campaign</button>
              <button type="button" className={`${sample} ${buttonVariants.ghost}`}>See a sample report</button>
            </div>
            <div role="group" aria-label="Sample toggle" className={`${segmentGroup} self-start`}>
              <button type="button" className={`${segment(true)} h-10 px-4`}>For brands</button>
              <button type="button" className={`${segment(false)} h-10 px-4`}>For drivers</button>
            </div>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Phone
              <input type="tel" placeholder="07X XXX XXXX" className="h-12 rounded-[10px] border border-ink/25 bg-foam px-3.5 text-base" />
            </label>
          </div>
        </section>

        <section className={`${panel} flex flex-wrap items-center gap-8 bg-mist-deep`}>
          <div className="flex flex-[1_1_320px] flex-col gap-3">
            <h2 className={title}>How it shows up</h2>
            <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed">
              <li>Heroes sit on lagoon. Coral marks the one thing to do next.</li>
              <li>Fine hairlines on cards and inputs, depth only on the 3D phone and vehicles.</li>
              <li>The route line with a coral dot marks real routes only.</li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            {[
              ["For brands", "Proof it was seen", "bg-coral text-ink", ""],
              ["For drivers", "Earn on your route", "bg-lagoon text-on-dark", "text-coral"],
            ].map(([label, line, surface, accent]) => (
              <div key={label} className={`flex h-[160px] w-[184px] flex-col justify-between rounded-[14px] p-4 ${surface}`}>
                <span className={`text-sm font-semibold ${accent}`}>{label}</span>
                <span className="font-display text-2xl font-semibold leading-none">{line}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
