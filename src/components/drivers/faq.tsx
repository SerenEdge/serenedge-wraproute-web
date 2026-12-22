import Image from "next/image";
import tukRear from "@/assets/tuk-rear.webp";
import { Section } from "../section";
import { heading, lede } from "../ui";

const questions = [
  { q: "Will the sticker damage my paint?", a: "We use vehicle-grade vinyl and our own team fits and removes it, so it comes off cleanly at the end of the campaign." },
  { q: "Do I have to change my routes?", a: "No. Brands choose drivers who already cover their areas, so you keep driving the way you do now." },
  { q: "Can I choose which brand I carry?", a: "Yes. You only see campaigns that fit your vehicle, and you pick the one you want." },
  { q: "Can I switch my location off?", a: "Yes, any time. Hours with location off are not counted toward your pay. Brands see areas and totals, never your live position." },
  { q: "Why do you ask for photos?", a: "To show brands the ad is really out on the road. A photo check takes a minute in the app." },
  { q: "When do I get paid?", a: "Every month, for the hours counted that month. Rush hours count at a higher rate." },
];

export function Faq() {
  return (
    <Section id="faq" containerClassName="gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
      <div className="flex flex-col gap-4">
        <h2 className={heading}>Questions drivers ask</h2>
        <p className={`${lede} text-secondary`}>
          Something else? <a href="#contact" className="font-semibold text-coral-text underline underline-offset-4">Ask our team</a>
        </p>
        <Image src={tukRear} quality={90} alt="" sizes="(min-width: 1024px) 560px, 90vw" className="mx-auto mt-auto w-full max-w-[540px] max-lg:max-w-72" />
      </div>
      <div className="self-center border-b border-line">
        {questions.map((item, index) => (
          <details key={item.q} name="driver-faq" open={index === 0} className="group border-t border-line">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-xl font-medium md:text-2xl [&::-webkit-details-marker]:hidden">
              {item.q}
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="shrink-0 text-coral-text transition-transform duration-200 ease-route group-open:rotate-45">
                <path d="M10 3V17M3 10H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </summary>
            <p className="max-w-[36rem] pb-6 leading-relaxed text-secondary">{item.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
