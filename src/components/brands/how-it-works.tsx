"use client";

import { memo, useEffect, useRef, useState } from "react";
import { restingScroll } from "../motion/smooth-scroll";
import { container } from "../ui";
import { CampaignFilm } from "./campaign-film";

/* Sample campaign; the figures match the sample report further down. */
const chapters: { tab: string; title: string; body: string; facts: [string, string][] }[] = [
  {
    tab: "Brief",
    title: "You choose the areas",
    body: "Tell us what you are promoting, where, and for how long.",
    facts: [["Areas", "Kollupitiya, Borella"], ["Vehicles", "24 tuk-tuks"], ["For", "12 weeks"]],
  },
  {
    tab: "Wrap",
    title: "We design it and wrap it",
    body: "Our team sizes the design for each vehicle, from a tuk-tuk tent to a full bus, then prints it and fits it at our bay.",
    facts: [["Brand", "Kalu Coffee"], ["Wrap", "Full body"]],
  },
  {
    tab: "Drive",
    title: "Drivers carry it",
    body: "They already work your areas and picked your brand in our app. They drive as usual, with GPS logging the way.",
    facts: [["Tracking", "On"], ["Photo checks", "At random times"]],
  },
  {
    tab: "Proof",
    title: "You see everywhere it went",
    body: "Every week you get the routes, the hours in your areas and the distance driven.",
    facts: [["In your areas", "1,184 h"], ["Driven", "6,420 km"]],
  },
];

/** Kept apart so that scrolling, which moves the film every frame, only redraws the words when the chapter changes. */
const Words = memo(function Words({ index }: { index: number }) {
  return (
    <div className="grid">
      {chapters.map((chapter, i) => (
        <div key={chapter.tab} aria-hidden={i !== index} className={`col-start-1 row-start-1 flex flex-col gap-2 transition-opacity lg:gap-3 duration-200 ease-route ${i === index ? "opacity-100" : "opacity-0"}`}>
          <h3 className="font-display text-[clamp(26px,2.8vw,40px)] flat:text-2xl font-medium leading-[1.06] tracking-[-0.02em] text-balance">{chapter.title}</h3>
          <p className="leading-normal text-secondary lg:text-lg lg:leading-relaxed">{chapter.body}</p>
          <dl className="flex gap-4 border-t border-line pt-2 md:mt-2 md:flex-col md:gap-0 md:border-0 md:pt-0 flat:mt-0 flat:flex-row flat:gap-4 flat:border-t flat:pt-2">
            {chapter.facts.map(([term, detail]) => (
              <div key={term} className="flex flex-1 flex-col text-[15px] md:flex-row md:justify-between md:gap-6 md:border-t md:border-line md:py-2 flat:flex-col flat:gap-0 flat:border-0 flat:py-0">
                <dt className="text-secondary">{term}</dt>
                <dd className="font-semibold">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
});

/** One campaign as a single camera move. Scrolling is the timeline. */
export function BrandsHowItWorks() {
  const [at, setAt] = useState(0);
  // Where the film will stop, so it can glide there in one movement
  const [rest, setRest] = useState(0);
  const track = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const index = Math.min(chapters.length - 1, Math.floor(at));

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const read = () => {
      frame = 0;
      if (!panel.current) return;
      const room = node.offsetHeight - panel.current.offsetHeight;
      const offset = panel.current.getBoundingClientRect().top - node.getBoundingClientRect().top;
      const next = room > 0 ? Math.min(1, Math.max(0, offset / room)) * chapters.length : 0;
      // Without motion the view changes once per chapter instead of travelling
const reading = (value: number) => (still.matches ? Math.min(chapters.length - 1, Math.floor(value)) + 0.9 : Math.round(value * 200) / 200);
      setAt(reading(next));
      const nav = parseFloat(getComputedStyle(panel.current).top) || 0;
      const later = nav - node.getBoundingClientRect().top + restingScroll() - window.scrollY;
      setRest(reading(room > 0 ? Math.min(1, Math.max(0, later / room)) * chapters.length : 0));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const show = (chapter: number) => {
    const node = track.current;
    if (!node || !panel.current) return;
    const room = node.offsetHeight - panel.current.offsetHeight;
    const nav = parseFloat(getComputedStyle(panel.current).top) || 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY - nav + (room * (chapter + 0.8)) / chapters.length, behavior: still ? "instant" : "smooth" });
  };

  return (
    <section ref={track} id="how" data-section tabIndex={-1} aria-labelledby="how-title" className="relative h-[400svh] bg-mist lg:h-[460svh] text-ink">
      <div ref={panel} className="sticky top-[var(--nav-height)] flex h-[calc(100svh-var(--nav-height))] flex-col overflow-clip flat:flex-row">
        <div className="relative min-h-0 flex-1 flat:min-w-0 lg:absolute lg:inset-0">
          <CampaignFilm at={at} rest={rest} label={`A sample campaign in Colombo. ${chapters[index].title}`} />
          {/* Quietens the film so the words lead */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-lagoon-deep/20" />
        </div>
        <div className={`${container} pointer-events-none relative flex w-full flat:w-1/2 flat:items-center lg:h-full lg:items-center lg:justify-end`}>
          <div className="pointer-events-auto flex w-full flex-col gap-3 pb-3 pt-4 flat:gap-2 flat:py-2 md:gap-5 md:py-6 lg:w-[420px] lg:rounded-2xl lg:gap-6 lg:bg-mist lg:p-8">
            <h2 id="how-title" className="text-[15px] font-medium text-secondary">How a campaign works for your brand</h2>
            <Words index={index} />
            <ol className="grid grid-cols-4 gap-2">
              {chapters.map((chapter, i) => (
                <li key={chapter.tab}>
                  <button type="button" aria-current={i === index ? "step" : undefined} aria-label={chapter.title} onClick={() => show(i)} className={`flex min-h-11 w-full flex-col gap-2 py-2 text-left text-sm font-medium transition-colors duration-150 ${i === index ? "text-ink" : "text-muted hover:text-ink"}`}>
                    <span aria-hidden="true" className="h-0.5 w-full overflow-hidden rounded-full bg-ink/15">
                      <span className="block h-full origin-left bg-coral" style={{ transform: `scaleX(${Math.min(1, Math.max(0, at - i))})` }} />
                    </span>
                    {chapter.tab}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
