import type { Metadata } from "next";
import Image from "next/image";
import iconBlack from "@/assets/brand/icon-black.svg";
import iconWhite from "@/assets/brand/icon-white.svg";
import roadPattern from "@/assets/brand/road-pattern.svg";
import stackedOnCocoa from "@/assets/brand/stacked-on-cocoa.svg";
import stackedOnPaper from "@/assets/brand/stacked-on-paper.svg";
import { Logo, LogoMark, type LogoSurface } from "@/components/logo";
import { Peel, Road } from "@/components/shapes";
import { buttonBase, buttonVariants, card, container, heading, segment, segmentGroup, tag, title } from "@/components/ui";

export const metadata: Metadata = {
  title: "Brand kit",
  robots: { index: false },
};

const lockups: { on: LogoSurface; name: string; surface: string }[] = [
  { on: "red", name: "On tuk red", surface: "bg-tuk-red" },
  { on: "cream", name: "On cream", surface: "bg-cream" },
  { on: "cocoa", name: "On dark cocoa", surface: "bg-cocoa" },
  { on: "paper", name: "On paper", surface: "border-2 border-sand bg-paper" },
];

const donts = [
  "Don't bring in other colours",
  "Don't stretch or squash it",
  "Don't put dark text on red",
  "Don't tilt it",
  "Don't place it on a busy pattern or photo",
  "Don't mirror it. The peel stays bottom right",
];

const leads = [
  { name: "Tuk red", hex: "#D9231C", rgb: "217 35 28", cmyk: "0 84 87 15", use: "Main background, about 60%", surface: "bg-tuk-red text-paper md:flex-[60]" },
  { name: "Cream", hex: "#FFF1D6", rgb: "255 241 214", cmyk: "0 5 16 0", use: "Light sections, about 24%", surface: "bg-cream text-cocoa md:flex-[26]" },
  { name: "Dark cocoa", hex: "#2A1210", rgb: "42 18 16", cmyk: "0 57 62 84", use: "Footer, buttons and text, about 16%", surface: "bg-cocoa text-cream md:flex-[24]" },
];

const helpers = [
  { name: "Paper", hex: "#FFFBF2", use: "Small text on red, cards", swatch: "border-2 border-sand bg-paper" },
  { name: "Deep red", hex: "#A81610", use: "Links, errors, pressed buttons", swatch: "bg-deep-red" },
  { name: "Blush", hex: "#F7C9B8", use: "Tags, soft fills", swatch: "bg-blush" },
  { name: "Sand", hex: "#F0DDB8", use: "Lines, maps, dividers", swatch: "bg-sand" },
  { name: "Clay", hex: "#6B4A42", use: "Quiet text on cream", swatch: "bg-clay" },
  { name: "Paid green", hex: "#0E7A43", use: "Money earned, nothing else", swatch: "bg-paid-green" },
];

const pairs = [
  { ratio: "4.4 : 1", size: "big text only", pair: "bg-tuk-red text-cream" },
  { ratio: "4.8 : 1", size: "any size", pair: "bg-tuk-red text-paper" },
  { ratio: "15.7 : 1", size: "any size", pair: "bg-cream text-cocoa" },
  { ratio: "15.7 : 1", size: "any size", pair: "bg-cocoa text-cream" },
  { ratio: "4.4 : 1", size: "big text only", pair: "bg-cream text-tuk-red" },
];

const scale = [
  { name: "Poster 84", sample: "Drive it. Earn it.", style: "font-display text-[clamp(44px,6vw,84px)] leading-none tracking-[-0.05em]" },
  { name: "Headline 60", sample: "Your route pays now", style: "font-display text-[clamp(34px,4.4vw,60px)] leading-none tracking-[-0.045em]" },
  { name: "Title 36", sample: "Pick a brand you like", style: "font-display text-[clamp(26px,3vw,36px)] leading-none tracking-[-0.03em]" },
  { name: "Lead 24", sample: "We fit the sticker and you drive as usual.", style: "text-xl leading-snug md:text-2xl" },
  { name: "Body 18", sample: "Paid every month for your hours on the road.", style: "text-lg" },
  { name: "Button 20", sample: "Register my vehicle", style: "text-xl font-bold" },
];

const rules = [
  "Fill the whole surface with red, then add as little as you can",
  "Paper cards on red, and a red bar for the nav with paper text",
  "One red button per screen, cocoa and outlined buttons for the rest",
  "Green only for money earned",
  "Small text on red is always paper, and text on red is never dark",
  "One shape per layout, two at most",
];

const sample = `${buttonBase} h-14 px-6 text-lg`;
const band = `${container} flex flex-col gap-8 py-14 lg:gap-10 lg:py-20`;

export default function BrandKitPage() {
  return (
    <main>
      <header className="on-red relative flex min-h-[min(100svh,720px)] flex-col overflow-hidden bg-tuk-red text-paper">
        <div className={`${container} flex w-full flex-1 flex-col justify-between gap-16 py-12 lg:py-20`}>
          <Logo on="red" width={560} className="h-auto w-full max-w-[240px] md:max-w-[560px]" />
          <div className="flex max-w-[60%] flex-col gap-4">
            <h1 className={heading}>Brand kit 1A</h1>
            <p className="text-lg md:text-2xl">Red leads. Loud, local and made for the road.</p>
          </div>
        </div>
        <Peel under="paper" className="size-32 md:size-64" />
      </header>

      <section aria-labelledby="logo" className="on-light bg-paper">
        <div className={band}>
          <div className="flex flex-col gap-3">
            <h2 id="logo" className={heading}>Logo</h2>
            <p className="text-lg">The sticker is the Wrap. The road on it draws an R for Route, and its last stretch runs under the peel.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {lockups.map((item) => (
              <li key={item.on} className="flex flex-col gap-3">
                <span className={`flex h-44 items-center justify-center rounded-2xl ${item.surface}`}>
                  <Logo on={item.on} width={200} />
                </span>
                <span className="font-semibold">{item.name}</span>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="flex h-52 items-center justify-center rounded-2xl bg-cocoa">
              <Image src={stackedOnCocoa} alt="WrapRoute, stacked logo for dark cocoa" className="w-32" />
            </div>
            <div className="flex h-52 items-center justify-center rounded-2xl border-2 border-sand bg-paper">
              <Image src={stackedOnPaper} alt="WrapRoute, stacked logo for paper" className="w-32" />
            </div>
            <div className="flex h-52 items-center justify-center rounded-2xl border-2 border-sand bg-paper">
              <Image src={iconBlack} alt="WrapRoute icon for one-colour printing in black" className="w-20" />
            </div>
            {/* The one place true black is right: showing the one-colour version */}
            <div className="flex h-52 items-center justify-center rounded-2xl bg-[#000]">
              <Image src={iconWhite} alt="WrapRoute icon for one-colour printing in white" className="w-20" />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="logo-rules" className="on-light bg-cream">
        <div className={band}>
          <div className="flex flex-col gap-3">
            <h2 id="logo-rules" className={heading}>Logo rules</h2>
            <p className="text-lg">Give it room, keep it big enough, and leave the shape alone.</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <div className={`${card} flex flex-col items-center justify-center gap-6 px-4 py-12 md:p-12`}>
              {/* The peel is 45.9 of the logo's 634 wide, so that is the padding too */}
              <span className="w-full max-w-[520px] rounded-md border-[3px] border-dashed border-tuk-red p-[6.3%]">
                <Logo on="paper" width={440} className="h-auto w-full" />
              </span>
              <p className="text-center font-semibold">Clear space on every side = the height of the peeled corner</p>
            </div>
            <ul className={`${card} flex flex-col justify-center divide-y-2 divide-sand px-6 py-4`}>
              {donts.map((item) => (
                <li key={item} className="py-3 text-lg font-semibold">{item}</li>
              ))}
            </ul>
          </div>
          <ul className="grid gap-4 md:grid-cols-3">
            {[
              { name: "Horizontal", size: "110 px or 30 mm wide, no smaller", logo: <Logo on="paper" width={110} /> },
              { name: "Stacked", size: "72 px or 20 mm wide, no smaller", logo: <Image src={stackedOnPaper} alt="WrapRoute" className="w-[72px]" /> },
              { name: "Icon", size: "16 px or 6 mm wide, no smaller", logo: <LogoMark on="paper" size={16} /> },
            ].map((item) => (
              <li key={item.name} className={`${card} flex flex-col gap-1 p-6`}>
                <span className="mb-4 flex h-14 items-center">{item.logo}</span>
                <span className={`${title} text-2xl`}>{item.name}</span>
                <span>{item.size}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="colour" className="on-light bg-paper">
        <div className={band}>
          <div className="flex flex-col gap-3">
            <h2 id="colour" className={heading}>Colour</h2>
            <p className="text-lg">Red does the shouting. Cream carries the words and cocoa holds the edges.</p>
          </div>
          <ul className="flex flex-col overflow-hidden rounded-2xl md:flex-row">
            {leads.map((colour) => (
              <li key={colour.name} className={`flex min-h-56 flex-col justify-between gap-10 p-6 md:min-h-96 lg:p-8 ${colour.surface}`}>
                <span className={`${title} text-4xl lg:text-5xl`}>{colour.name}</span>
                <span className="flex flex-col gap-1">
                  <span className="text-2xl font-bold">{colour.hex}</span>
                  <span>RGB {colour.rgb}</span>
                  <span>CMYK {colour.cmyk}</span>
                  <span className="mt-2 font-semibold">{colour.use}</span>
                </span>
              </li>
            ))}
          </ul>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {helpers.map((colour) => (
              <li key={colour.name} className="flex flex-col gap-3">
                <span className={`h-24 rounded-2xl ${colour.swatch}`} />
                <span className="flex flex-col leading-snug">
                  <span className="font-bold">{colour.name}</span>
                  <span>{colour.hex}</span>
                  <span className="text-clay">{colour.use}</span>
                </span>
              </li>
            ))}
          </ul>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {pairs.map((item) => (
              <li key={item.pair} className={`flex flex-col gap-1 rounded-2xl p-5 ${item.pair} ${item.pair.startsWith("bg-cream") ? "border-2 border-sand" : ""}`}>
                <span className="font-display text-4xl leading-none tracking-[-0.04em]">Aa</span>
                {/* The two pairs for big text only say so at a size where they pass */}
                <span className="text-2xl font-bold leading-snug">{item.ratio}, {item.size}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="fonts" className="on-red bg-tuk-red text-paper">
        <div className={band}>
          <div className="flex flex-col gap-3">
            <h2 id="fonts" className={heading}>Fonts</h2>
            <p className="text-lg">Four families, all free from Google Fonts, so anyone on the team can install them.</p>
          </div>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <span aria-hidden="true" className="font-display text-[clamp(140px,20vw,260px)] leading-[0.8] tracking-[-0.06em] text-cream">Aa</span>
                <h3 className={`${title} mt-6 text-4xl`}>Bricolage Grotesque</h3>
                <p className="text-lg">ExtraBold 800 only, set tight. For headlines, numbers, labels and anything that goes on a vehicle.</p>
              </div>
              <div className="flex flex-col gap-3 border-t-2 border-paper pt-6">
                <h3 className="text-4xl font-semibold tracking-[-0.02em]">Figtree</h3>
                <p className="text-lg">Medium 500 to Bold 700. For everything people read or tap. Never below 16 px on screen.</p>
              </div>
              <div className="grid gap-6 border-t-2 border-paper pt-6 sm:grid-cols-2">
                <p className="flex flex-col gap-2">
                  <span lang="si" className="font-display text-3xl leading-tight">අමතර ආදායමක්</span>
                  Noto Sans Sinhala 900
                </p>
                <p className="flex flex-col gap-2">
                  <span lang="ta" className="font-display text-3xl leading-tight">கூடுதல் வருமானம்</span>
                  Noto Sans Tamil 900
                </p>
              </div>
            </div>
            <dl className="flex flex-col justify-between">
              {scale.map((item) => (
                <div key={item.name} className="grid items-baseline gap-x-6 gap-y-2 border-t-2 border-paper py-6 md:grid-cols-[7rem_1fr]">
                  <dt className="font-semibold">{item.name}</dt>
                  <dd className={item.style}>{item.sample}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="shapes" className="on-light bg-cream">
        <div className={band}>
          <div className="flex flex-col gap-3">
            <h2 id="shapes" className={heading}>Shapes</h2>
            <p className="text-lg">Four pieces, all taken from the logo. Use one per layout, two at most.</p>
          </div>
          <ul className="grid gap-x-4 gap-y-10 md:grid-cols-3">
            <li className="flex flex-col gap-3">
              <div className="relative h-72 overflow-hidden rounded-2xl rounded-br-none bg-tuk-red p-6 text-paper">
                <p className={`${title} max-w-[12ch] text-4xl`}>Your tuk. Your extra income.</p>
                <Peel under="cream" className="size-28" />
              </div>
              <h3 className={`${title} text-3xl`}>The peel</h3>
              <p>Lift the bottom right corner of a poster, card or post. Never two corners.</p>
            </li>
            <li className="flex flex-col gap-3">
              <div className="h-72 overflow-hidden rounded-2xl bg-cocoa">
                <Road on="cocoa" viewBox="0 0 450 288" d="M0 216H88A48 48 0 0 0 136 168V120A48 48 0 0 1 184 72H360" end={[362, 72]} className="size-full" />
              </div>
              <h3 className={`${title} text-3xl`}>The road</h3>
              <p>Runs in from an edge and ends at one dot. Corners are round, never sharp.</p>
            </li>
            <li className="flex flex-col gap-3">
              <div className="flex h-72 flex-col items-start justify-center gap-4 whitespace-nowrap rounded-2xl bg-tuk-red p-6 text-3xl md:max-lg:text-2xl lg:p-8">
                <span className={`${tag} bg-cream px-5 py-2 text-cocoa`}>Colombo 03</span>
                <span className={`${tag} bg-cocoa px-5 py-2 text-cream`}>Free to join</span>
                <span className={`${tag} bg-paper px-5 py-2 text-cocoa`}>8 weeks</span>
              </div>
              <h3 className={`${title} text-3xl`}>The label</h3>
              <p>Short words on a sticker shape. Good for areas, dates and weeks.</p>
            </li>
          </ul>
          <div className="flex flex-col gap-3">
            <Image src={roadPattern} alt="Cream roads winding between WrapRoute stickers on tuk red" className="h-72 w-full rounded-2xl object-cover" />
            <h3 className={`${title} text-3xl`}>The road pattern</h3>
            <p>Fills a surface by itself. Keep words and the logo off it.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="interface" className="on-red bg-tuk-red text-paper">
        <div className={band}>
          <div className="flex flex-col gap-3">
            <h2 id="interface" className={heading}>App and website</h2>
            <p className="text-lg">Red background, paper cards. One red button per screen, and green only for money.</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className={`${card} flex flex-col items-start gap-4 p-6 lg:p-8`}>
              <h3 className={`${title} mb-2 text-3xl`}>Buttons</h3>
              <button type="button" className={`${sample} ${buttonVariants.red}`}>Register my vehicle</button>
              <button type="button" className={`${sample} ${buttonVariants.cocoa}`}>Plan a campaign</button>
              <button type="button" className={`${sample} ${buttonVariants.outline}`}>See a sample report</button>
              <div className="flex w-full flex-wrap gap-2 border-t-2 border-sand pt-6 text-lg">
                <span className={`${tag} bg-cocoa text-cream`}>Tuk</span>
                <span className={`${tag} bg-sand`}>Bus</span>
                <span className={`${tag} bg-blush`}>Colombo</span>
                <span className={`${tag} bg-paid-green text-paper`}>Paid</span>
              </div>
              <div className="flex flex-wrap gap-3">
                <span className={`${sample} border-deep-red bg-deep-red text-paper`}>Pressed</span>
                <button type="button" disabled className={`${sample} ${buttonVariants.red}`}>Not ready</button>
              </div>
            </div>
            <div className={`${card} flex flex-col gap-5 p-6 lg:p-8`}>
              <h3 className={`${title} mb-1 text-3xl`}>Form</h3>
              <div role="group" aria-label="Sample toggle" className={segmentGroup}>
                <button type="button" aria-pressed="true" className={`${segment(true)} h-11 flex-1`}>Tuk</button>
                <button type="button" aria-pressed="false" className={`${segment(false)} h-11 flex-1`}>Bus</button>
                <button type="button" aria-pressed="false" className={`${segment(false)} h-11 flex-1`}>Car</button>
              </div>
              <label className="flex flex-col gap-1.5 font-semibold">
                Phone
                <input type="tel" placeholder="07X XXX XXXX" className="h-14 w-full rounded-2xl border-2 border-cocoa bg-paper px-4 text-lg font-medium" />
              </label>
              <label className="flex flex-col gap-1.5 font-semibold">
                Where you usually drive
                <input type="text" placeholder="Colombo, Kandy, Galle" className="h-14 w-full rounded-2xl border-2 border-cocoa bg-paper px-4 text-lg font-medium" />
              </label>
              <label className="flex min-h-11 items-center gap-3 font-semibold">
                <input type="checkbox" defaultChecked className="size-6 accent-deep-red" />
                Location on while I drive
              </label>
              <p className="font-bold text-deep-red">Check the phone number. It needs 10 digits.</p>
            </div>
            <div className={`${card} flex flex-col gap-4 p-6 lg:p-8`}>
              <h3 className={`${title} mb-1 text-3xl`}>Rules</h3>
              <ul className="flex flex-col divide-y-2 divide-sand">
                {rules.map((rule) => (
                  <li key={rule} className="py-3 text-lg font-semibold leading-snug first:pt-0">{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
