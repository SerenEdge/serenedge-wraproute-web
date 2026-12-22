import Image from "next/image";
import busWrap from "@/assets/bus-wrap.webp";
import tukWrap from "@/assets/tuk-wrap.webp";
import { site } from "@/lib/site";
import { ContactForm, type Audience } from "./contact-form";
import { Section } from "./section";
import { Peel } from "./shapes";
import { card, heading, lede } from "./ui";

export function ContactSection({ defaultAudience, title, intro }: { defaultAudience: Audience; title: string; intro: string }) {
  const vehicle = defaultAudience === "brand" ? busWrap : tukWrap;

  return (
    <Section id="contact" tone="red" className="max-lg:min-h-0! lg:min-h-[calc(100svh-var(--nav-height)-92px)]!" containerClassName="gap-6 flat:grid flat:grid-cols-[2fr_3fr] lg:gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
      <div className="flex flex-col gap-3 lg:gap-4">
        <h2 className={heading}>{title}</h2>
        <p className={`${lede} max-w-[34ch]`}>{intro}</p>
        <Image src={vehicle} quality={90} alt="" sizes="(min-width: 1024px) 600px, 1px" className="my-auto hidden w-full max-w-[600px] lg:block" />
        <div className="leading-relaxed">
          <p>{site.location}</p>
          <p className="flex flex-wrap gap-x-6 font-semibold underline-offset-4 pointer-coarse:[&>a]:py-2.5">
            <a href={`mailto:${site.email}`} className="hover:underline">{site.email}</a>
            <a href={`tel:${site.phone.replaceAll(" ", "")}`} className="hover:underline">{site.phone}</a>
          </p>
        </div>
      </div>
      <div className={`relative w-full self-center overflow-hidden ${card} rounded-br-none! max-md:pb-6`}>
        <ContactForm defaultAudience={defaultAudience} />
        <Peel under="tuk-red" className="size-12 md:size-24" />
      </div>
    </Section>
  );
}
