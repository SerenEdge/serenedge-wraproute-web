import { site } from "@/lib/site";
import { ContactForm, type Audience } from "./contact-form";
import { container } from "./ui";

export function ContactSection({ defaultAudience, intro }: { defaultAudience: Audience; intro: string }) {
  return (
    <section id="contact" className="border-t-2 border-ink bg-yellow">
      <div className={`${container} flex flex-wrap gap-12 py-24`}>
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
          <h2 className="font-display text-[clamp(40px,4.5vw,60px)] font-extrabold leading-none tracking-[-0.02em]">Talk to us</h2>
          <p className="text-[19px] leading-normal">{intro}</p>
          <p className="text-[17px] leading-normal">
            {site.location}
            <br />
            {site.email} · {site.phone}
          </p>
        </div>
        <ContactForm defaultAudience={defaultAudience} />
      </div>
    </section>
  );
}
