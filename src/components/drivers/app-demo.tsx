"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { sampleBrands, vehicleKinds, wrapFor, type BrandId, type VehicleName } from "@/lib/campaign";
import type { Companion } from "@/three/scenes/handset";
import { CampaignScreen } from "../phone/screens/campaign";
import { FittingScreen } from "../phone/screens/fitting";
import { MonthScreen } from "../phone/screens/month";
import { PhotoScreen } from "../phone/screens/photo";
import { RegisterScreen } from "../phone/screens/register";
import { PhoneStage } from "../scene/phone-stage";
import { container, heading, lede, title } from "../ui";

type Point = { spot: string; title: string; body: string };
type Chapter = { tab: string; title: string; angle: number; points: [Point, Point, Point] };

/* The drive itself is shown in the hero, so it is not repeated here. */
const chapters: Chapter[] = [
  {
    tab: "Register",
    title: "Add your vehicle",
    angle: 0.46,
    points: [
      { spot: "vehicle", title: "Choose what you drive", body: "Try another one. The vehicle beside the phone changes with you." },
      { spot: "area", title: "Say where you drive", body: "Brands look for drivers who already cover their areas." },
      { spot: "action", title: "Send it to us", body: "We check the vehicle and set up your account." },
    ],
  },
  {
    tab: "Choose",
    title: "Choose the brand you carry",
    angle: 0.38,
    points: [
      { spot: "list", title: "You decide", body: "You only see campaigns that match your vehicle and area. Tap a brand to see it on yours." },
      { spot: "terms", title: "Know the terms first", body: "Each one shows the wrap, how long it runs and how many places are left." },
      { spot: "action", title: "Reserve your place", body: "The sticker is held for you while you book a fitting." },
    ],
  },
  {
    tab: "Fit",
    title: "Book a fitting",
    angle: 0.52,
    points: [
      { spot: "slots", title: "Pick a time at our bay", body: "Fitting takes about an hour." },
      { spot: "removal", title: "We take it off too", body: "Our team removes the vinyl cleanly when the campaign ends." },
      { spot: "action", title: "Confirm it", body: "No calls and no paperwork to chase." },
    ],
  },
  {
    tab: "Check",
    title: "Send a photo now and then",
    angle: 0.42,
    points: [
      { spot: "frame", title: "Show the vehicle and the ad", body: "It proves to the brand that the ad is really out on the road." },
      { spot: "safe", title: "Only when you have stopped", body: "The app asks at random times, or if you stay in one place for long." },
      { spot: "action", title: "Try it", body: "Take photo snaps the vehicle standing beside the phone." },
    ],
  },
  {
    tab: "Earn",
    title: "See your month",
    angle: 0.5,
    points: [
      { spot: "total", title: "Every tracked hour adds up", body: "You are paid once a month, only for hours with tracking on." },
      { spot: "weeks", title: "Compare your weeks", body: "Tap a bar to open that week." },
      { spot: "rush", title: "Rush hours stand out", body: "They pay a higher rate, so the app keeps them separate." },
    ],
  },
];

const POINTS = 3;
const LAST = chapters.length * POINTS - 1;
const PINNED = "(min-width: 1024px) and (min-height: 680px)";

/** Marks the part of the screen being explained. */
function Spotlight({ spot, children }: { spot: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    root.current?.querySelectorAll<HTMLElement>("[data-spot]").forEach((node) => node.toggleAttribute("data-lit", node.dataset.spot === spot));
  });
  return <div ref={root} className="h-full">{children}</div>;
}

/**
 * On wide screens the section stays put while scrolling walks through fifteen short points.
 * Elsewhere it plays through once by itself until it is touched.
 */
export function AppDemo() {
  const [step, setStep] = useState(0);
  const [vehicle, setVehicle] = useState<VehicleName>("Tuk-tuk");
  const [brand, setBrand] = useState<BrandId>("kalu");
  const track = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  const index = Math.floor(step / POINTS);
  const chapter = chapters[index];
  const point = step % POINTS;

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const pinned = window.matchMedia(PINNED);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let timer = 0;
    let inView = false;

    const read = () => {
      frame = 0;
      if (!pinned.matches || !panel.current) return;
      const room = node.offsetHeight - panel.current.offsetHeight;
      const offset = panel.current.getBoundingClientRect().top - node.getBoundingClientRect().top;
      if (room > 0) setStep(Math.min(LAST, Math.floor((offset / room) * (LAST + 1))));
    };
    const onScroll = () => {
      if (inView) frame ||= requestAnimationFrame(read);
    };
    const tour = () => {
      clearInterval(timer);
      if (!inView || pinned.matches || still.matches) return;
      timer = window.setInterval(() => {
        if (touched.current) clearInterval(timer);
        else setStep((value) => Math.min(LAST, value + 1));
      }, 3200);
    };
    const sight = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      tour();
      onScroll();
    });
    sight.observe(node);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      sight.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, []);

  /** The section is pinned, so moving the page to a step is not seen as a jump. */
  const show = (next: number) => {
    const target = Math.max(0, Math.min(LAST, next));
    touched.current = true;
    setStep(target);
    const node = track.current;
    if (!node || !panel.current || !window.matchMedia(PINNED).matches) return;
    const room = node.offsetHeight - panel.current.offsetHeight;
    const nav = parseFloat(getComputedStyle(panel.current).top) || 0;
    window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY - nav + (room * (target + 0.5)) / (LAST + 1), behavior: "instant" });
  };

  const companion = useMemo<Companion>(() => {
    const kind = vehicleKinds[vehicle];
    const { coverage } = wrapFor(brand, vehicle);
    // Turn whichever part is being talked about towards the visitor
    const wrapped = coverage === "tent" ? 0.92 : -0.5;
    return { kind, coverage: index ? coverage : "none", art: sampleBrands[brand], side: 1, turn: index === 0 || index === 4 ? -0.62 : wrapped };
  }, [vehicle, brand, index]);

  return (
    <section ref={track} id="app" data-section tabIndex={-1} aria-label="The app" className="on-cocoa relative bg-cocoa text-cream pinned:h-[380svh]">
      <div ref={panel} className="flex flex-col overflow-clip pinned:sticky pinned:top-[var(--nav-height)] pinned:h-[calc(100svh-var(--nav-height))]">
        <div className={`${container} flex w-full flex-1 flex-col gap-3 py-8 flat:grid flat:grid-cols-2 flat:grid-rows-[auto_auto_1fr] flat:gap-x-6 lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10 lg:py-0`}>
          {/* A finger that only passes over on its way down the page ends in a cancel, so it does not stop the tour */}
          <div
            onPointerDown={(event) => (touched.current ||= event.pointerType === "mouse")}
            onPointerUp={() => (touched.current = true)}
            onFocus={() => (touched.current = true)}
            className="relative h-[clamp(540px,calc(100svh-var(--nav-height)-16px),660px)] min-w-0 max-lg:order-3 max-lg:-mx-5 sm:max-lg:-mx-6 flat:order-0! flat:row-span-3 flat:mx-0! lg:-ml-6 lg:h-auto lg:min-h-[600px]"
          >
            <PhoneStage label={`Driver app: ${chapter.title}. The vehicle beside it shows what you choose`} angle={chapter.angle} index={index} vehicle={companion} className="size-full lg:absolute lg:inset-0">
              {(shown, capture) => {
                const next = shown < chapters.length - 1 ? () => show((shown + 1) * POINTS) : undefined;
                const screens = [
                  <RegisterScreen key="register" vehicle={vehicle} onVehicle={setVehicle} onDone={next} />,
                  <CampaignScreen key="campaign" vehicle={vehicle} brand={brand} onBrand={setBrand} onDone={next} />,
                  <FittingScreen key="fitting" vehicle={vehicle} brand={brand} onDone={next} />,
                  <PhotoScreen key="photo" capture={capture} onDone={next} />,
                  <MonthScreen key="month" />,
                ];
                return <Spotlight spot={shown === index ? chapter.points[point].spot : ""}>{screens[shown]}</Spotlight>;
              }}
            </PhoneStage>
          </div>

          <div className="flex min-w-0 flex-col justify-center gap-8 lg:py-6">
            <div className="flex flex-col gap-3">
              <h2 className={heading}>Everything in one app</h2>
              <p className={`${lede} text-sand max-lg:text-base max-lg:leading-normal`}>Find campaigns, book your fitting and see your progress. Use the phone, it works.</p>
            </div>
            <div className="flex flex-col gap-2 max-lg:hidden">{list()}</div>
          </div>
          <div className="max-lg:order-1 flat:order-0! lg:hidden">{tabs()}</div>
          <div className="max-lg:order-2 flat:sticky flat:top-[calc(var(--nav-height)+16px)] flat:order-0! flat:self-start lg:hidden">{caption()}</div>
        </div>

        <div className={`${container} w-full pb-6 max-lg:hidden`}>{tabs()}</div>
      </div>
    </section>
  );

  function tabs() {
    return (
      <ol className="grid grid-cols-5 gap-2 sm:gap-4">
        {chapters.map((item, i) => (
          <li key={item.tab}>
            <button type="button" aria-current={i === index ? "step" : undefined} aria-label={item.title} onClick={() => show(i * POINTS)} className={`flex w-full flex-col gap-2 py-2 text-left text-base font-semibold transition-colors duration-150 max-lg:min-h-11 max-sm:tracking-tight ${i === index ? "text-cream" : "text-sand hover:text-cream"}`}>
              <span aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-clay">
                <span className="block h-full origin-left bg-tuk-red transition-transform duration-300 ease-route" style={{ transform: `scaleX(${i < index ? 1 : i > index ? 0 : (point + 1) / POINTS})` }} />
              </span>
              {item.tab}
            </button>
          </li>
        ))}
      </ol>
    );
  }

  /** One point at a time, right above the phone it describes. Every point holds its place, so the phone never moves. */
  function caption() {
    return (
      <div className="flex items-start justify-between gap-4">
        <div className="grid flex-1">
          {chapters.flatMap((item, i) =>
            item.points.map((entry, k) => {
              const lit = i === index && k === point;
              return (
                <div key={`${item.tab}-${entry.spot}`} aria-hidden={!lit} className={`col-start-1 row-start-1 flex flex-col gap-0.5 transition-opacity duration-200 ease-route ${lit ? "" : "opacity-0"}`}>
                  <h3 className="leading-snug text-sand">{item.title}</h3>
                  <p className="font-display text-xl tracking-[-0.03em] text-cream">{entry.title}</p>
                  <p className="leading-normal text-sand">{entry.body}</p>
                </div>
              );
            }),
          )}
        </div>
        <div className="flex gap-2">
          {[["Previous point", -1, "M12 4 6 10 12 16"], ["Next point", 1, "M8 4 14 10 8 16"]].map(([label, by, path]) => (
            <button key={label} type="button" aria-label={String(label)} disabled={step + Number(by) < 0 || step + Number(by) > LAST} onClick={() => show(step + Number(by))} className="flex size-11 items-center justify-center rounded-xl border-2 border-cream transition-colors duration-150 hover:bg-clay disabled:border-clay disabled:text-clay">
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d={String(path)} />
              </svg>
            </button>
          ))}
        </div>
      </div>
    );
  }

  function list() {
    return (
      <>
        <h3 className={`text-[32px] ${title}`}>{chapter.title}</h3>
        <ol className="flex flex-col">
          {chapter.points.map((item, i) => {
            const lit = i === point;
            return (
              <li key={item.spot} className="border-t-2 border-clay">
                <button type="button" aria-current={lit ? "true" : undefined} onClick={() => show(index * POINTS + i)} className="relative flex w-full flex-col gap-1 py-3 text-left">
                  <span aria-hidden="true" className={`absolute inset-x-0 -top-0.5 h-0.5 origin-left bg-tuk-red transition-transform duration-300 ease-route ${lit ? "scale-x-100" : "scale-x-0"}`} />
                  <span className={`text-lg font-bold transition-colors duration-200 ${lit ? "text-cream" : "text-sand"}`}>{item.title}</span>
                  <span className={`leading-normal transition-colors duration-200 ${lit ? "text-cream" : "text-sand"}`}>{item.body}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </>
    );
  }
}
