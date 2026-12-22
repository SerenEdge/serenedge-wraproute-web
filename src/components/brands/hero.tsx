import Image from "next/image";
import map from "@/assets/colombo-map.svg";
import { mapSize, routes } from "@/lib/colombo-routes";
import { Section } from "../section";
import { buttonBase, buttonVariants, heroHeading, lede } from "../ui";

export function BrandsHero() {
  return (
    <Section
      label="Overview"
      tone="red"
      // The sea carries on under the words
      className="bg-deep-red!"
      containerClassName="max-lg:flex-none flat:flex-1 flat:py-6"
      backdrop={
        <div className="relative min-h-[400px] flex-1 overflow-clip max-lg:order-last max-lg:[mask-image:linear-gradient(transparent,black_72px)] md:min-h-[520px] flat:absolute flat:inset-0 flat:min-h-0 flat:[mask-image:none] lg:absolute lg:inset-0 lg:min-h-0">
          {/* The map and its routes share one box. On wide screens it moves over with the page column. */}
          <div className="absolute inset-0 max-lg:inset-auto max-lg:-left-[560px] max-lg:-top-6 max-lg:aspect-[1600/870] max-lg:w-[1440px] md:max-lg:-left-[640px] md:max-lg:w-[1700px] flat:left-[8%] flat:top-0 flat:w-full lg:left-[max(1vw,50vw-640px)] lg:right-[min(-1vw,640px-50vw)]">
            <Image src={map} alt="" fill unoptimized loading="eager" fetchPriority="high" className="object-cover" />
            <svg viewBox={`0 0 ${mapSize.width} ${mapSize.height}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label="Street map of Colombo with the routes of three vehicles carrying your ad being drawn along its roads" className="absolute inset-0 size-full">
              {routes.map(({ id, color, seconds, start, d }) => {
                const pace = { animationDuration: `${seconds}s`, animationDelay: `${start}s` };
                return (
                  <g key={id}>
                    <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="route-line" style={pace} />
                    <g className="route-dot" style={{ ...pace, offsetPath: `path("${d}")` }}>
                      {/* The map is drawn small on a sideways phone, so the label grows there to stay readable */}
                      <g className="flat:scale-150">
                        <circle r="8" fill={color} stroke="var(--color-paper)" strokeWidth="3" />
                        <path d="M-29 -46H29A9 9 0 0 1 38 -37V-29A9 9 0 0 1 29 -20H8C4 -20 2.5 -15 0 -13.5C-2.5 -15 -4 -20 -8 -20H-29A9 9 0 0 1 -38 -29V-37A9 9 0 0 1 -29 -46Z" fill="var(--color-paper)" />
                        <text y="-27.5" textAnchor="middle" className="fill-cocoa text-[16px] font-bold">Your Ad</text>
                      </g>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      }
    >
      <div className="pointer-events-none flex max-w-[600px] flex-1 flex-col justify-center gap-4 lg:max-w-[clamp(390px,40vw,620px)] lg:gap-7 flat:max-w-[47%] flat:gap-3 [&_a]:pointer-events-auto">
        <h1 className={`${heroHeading} text-[clamp(44px,13.4vw,84px)]! lg:text-[clamp(56px,min(6.1vw,11.4svh),96px)]! flat:text-[32px]!`}>Your ad on Sri&nbsp;Lanka&apos;s streets, and a map of where it went</h1>
        <p className={`${lede} max-w-[26rem] max-lg:leading-normal lg:text-xl lg:max-xl:text-lg flat:text-base`}>
          We design your wrap, put it on tuk-tuks, buses, vans and cars that already drive your areas, and log every route by GPS.
        </p>
        <div className="flex flex-wrap gap-2 pt-1 sm:gap-3 flat:pt-0">
          <a href="#contact" className={`${buttonBase} ${buttonVariants.cocoa} h-14 px-4 text-lg max-sm:text-base sm:px-6 lg:max-xl:px-4 lg:max-xl:text-base flat:h-11 flat:px-4 flat:text-base`}>Plan a campaign</a>
          <a href="#reports" className={`${buttonBase} ${buttonVariants.outlineOnRed} h-14 px-4 text-lg max-sm:text-base sm:px-6 lg:max-xl:px-4 lg:max-xl:text-base flat:h-11 flat:px-4 flat:text-base`}>See a sample report</a>
        </div>
      </div>
    </Section>
  );
}
