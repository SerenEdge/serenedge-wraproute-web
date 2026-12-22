import Image from "next/image";
import busWrap from "@/assets/bus-wrap.webp";
import tukWrap from "@/assets/tuk-wrap.webp";
import { site } from "@/lib/site";
import { ContactForm, type Audience } from "./contact-form";
import { Section } from "./section";
import { heading, lede } from "./ui";

export function ContactSection({ defaultAudience, intro }: { defaultAudience: Audience; intro: string }) {
  const vehicle = defaultAudience === "brand" ? busWrap : tukWrap;

  return (
    <Section id="contact" tone="lagoon" className="lg:min-h-[calc(100svh-var(--nav-height)-92px)]!" containerClassName="gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
      <div className="flex flex-col gap-4">
        <h2 className={heading}>Talk to us</h2>
        <p className={`${lede} max-w-[34ch] text-on-dark-secondary`}>{intro}</p>
        <Image src={vehicle} quality={90} alt="" sizes="(min-width: 1024px) 600px, 1px" className="my-auto hidden w-full max-w-[600px] lg:block" />
        <p className="leading-relaxed text-on-dark-secondary">
          {site.location}
          <br />
          {site.email} · {site.phone}
        </p>
      </div>
      <div className="w-full self-center overflow-hidden rounded-2xl bg-foam text-ink">
        <ContactForm defaultAudience={defaultAudience} />
      </div>
    </Section>
  );
}
