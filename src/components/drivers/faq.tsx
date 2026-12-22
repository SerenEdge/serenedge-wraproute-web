import Image from "next/image";
import tukRear from "@/assets/tuk-rear.webp";
import { Section } from "../section";
import { heading, lede } from "../ui";

const questions = [
  { q: "Will the sticker damage my paint?", a: "We use vehicle-grade vinyl and our own team fits and removes it, so it comes off cleanly at the end of the campaign." },
  { q: "Do I have to change my routes?", a: "No. Brands choose drivers who already cover their areas, so you keep driving the way you do now." },
  { q: "Can I choose which brand I carry?", a: "Yes. You only see campaigns that fit your vehicle, and you pick the one you want." },
  { q: "Can I switch tracking off?", a: "Yes, any time, with one switch in the app. While it is off nothing is logged and that time is not paid. Brands see areas and totals, never your live position." },
  { q: "Why do you ask for photos?", a: "To show brands the ad is really out on the road. A photo check takes a minute in the app." },
  { q: "What exactly am I paid for?", a: "The hours you drive with the sticker on and tracking switched on. If you forget to switch it on, those hours are not logged and cannot be paid. Rush hours pay a higher rate, and we pay monthly." },
];

export function Faq() {
  return (
    <Section id="faq" className="max-lg:min-h-0!" containerClassName="gap-6 lg:gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 lg:flex lg:flex-col lg:items-start lg:gap-4">
        <h2 className={`${heading} max-lg:self-end`}>Questions drivers ask</h2>
        <p className={`${lede} text-clay max-lg:col-start-1 max-lg:mt-2 max-lg:self-start`}>
          Something else? <a href="#contact" className="whitespace-nowrap pointer-coarse:-my-3 pointer-coarse:inline-block pointer-coarse:py-3 font-bold text-deep-red underline underline-offset-4">Ask our team</a>
        </p>
        {/* On wide screens the space above the roof matches the space below the wheels: the picture's own shadow takes up its last seventh */}
        <div className="max-lg:col-start-2 max-lg:row-span-2 max-lg:row-start-1 max-lg:w-32 max-sm:-mr-3 md:max-lg:w-56 flat:w-36! lg:relative lg:-mx-[9%] lg:w-[118%] lg:flex-1">
          <div className="lg:absolute lg:inset-x-0 lg:bottom-0 lg:top-[clamp(40px,10.5svh,96px)]">
            <Image src={tukRear} quality={90} alt="" sizes="(min-width: 1024px) 680px, 90vw" className="lg:size-full lg:object-contain" />
          </div>
        </div>
      </div>
      <div className="border-b lg:self-center border-sand">
        {questions.map((item, index) => (
          <details key={item.q} name="driver-faq" open={index === 0} className="group border-t border-sand">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 font-display text-xl leading-tight tracking-[-0.025em] md:py-5 md:text-2xl [&::-webkit-details-marker]:hidden">
              {item.q}
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="shrink-0 text-deep-red transition-transform duration-200 ease-route group-open:rotate-45">
                <path d="M10 3V17M3 10H17" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </summary>
            <p className="max-w-[36rem] pb-6 leading-normal text-clay lg:text-lg">{item.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
