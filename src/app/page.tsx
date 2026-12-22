import type { Metadata } from "next";
import { ReportPreview } from "@/components/brands/report-preview";
import { VehiclePicker } from "@/components/brands/vehicle-picker";
import { ContactSection } from "@/components/contact-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { Steps } from "@/components/steps";
import { buttonBase, buttonVariants, container, heading, heroHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: { absolute: "WrapRoute for brands" },
};

const links = [
  { href: "#how", label: "How it works" },
  { href: "#vehicles", label: "Vehicles" },
  { href: "#reports", label: "Reports" },
];

const steps = [
  { title: "Tell us the brief", body: "What you are promoting, which areas and for how long." },
  { title: "We design the wrap", body: "Sized for each vehicle, from a tuk rear panel to a full bus side." },
  { title: "Drivers carry it", body: "Drivers who cover your areas pick it in our app. We fit it at our bay." },
  { title: "You get the proof", body: "A weekly map of routes, hours in your areas and distance driven." },
];

const reports = [
  {
    title: "Route maps",
    body: "See the streets your vehicles drove, day by day.",
    icon: (
      <>
        <path d="M4 19 L4 13 L10 13 L10 7 L16 7 L16 5" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="16" cy="5" r="2.5" fill="#FFC20E" stroke="#141414" strokeWidth="1.5" />
      </>
    ),
  },
  {
    title: "Hours in your areas",
    body: "How long your ad spent in the places you chose.",
    icon: (
      <g stroke="#141414" strokeWidth="2">
        <rect x="3" y="3" width="8" height="8" rx="2" fill="#FFC20E" />
        <rect x="13" y="3" width="8" height="8" rx="2" fill="none" />
        <rect x="3" y="13" width="8" height="8" rx="2" fill="none" />
        <rect x="13" y="13" width="8" height="8" rx="2" fill="none" />
      </g>
    ),
  },
  {
    title: "Weekly report",
    body: "A PDF you can forward to your team every week.",
    icon: (
      <>
        <path d="M6 3 H15 L19 7 V21 H6 Z" fill="none" stroke="#141414" strokeWidth="2" strokeLinejoin="round" />
        <path d="M9 12 H16 M9 16 H14" stroke="#141414" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  {
    title: "Photo checks",
    body: "Drivers send photos of the vehicle and ad at random times, so you know it is really out there.",
    icon: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="3" fill="none" stroke="#141414" strokeWidth="2" />
        <path d="M8 7 L9.5 4 H14.5 L16 7" fill="none" stroke="#141414" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="12" cy="13.5" r="3.5" fill="#FFC20E" stroke="#141414" strokeWidth="2" />
      </>
    ),
  },
];

export default function BrandsPage() {
  return (
    <>
      <SiteNav audience="brands" links={links} cta="Plan a campaign" />
      <main>
        <header className="border-b-2 border-ink bg-yellow">
          <div className={`${container} flex flex-wrap items-center gap-12 pb-20 pt-[72px]`}>
            <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-6">
              <h1 className={heroHeading}>Your ad on Sri Lanka&apos;s streets, with proof it was seen</h1>
              <p className="max-w-[34rem] text-xl leading-normal">
                We design your wrap, put it on tuks, buses and hire cars that already drive your areas, and send you a map of every route.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href="#contact" className={`${buttonBase} ${buttonVariants.ink} px-6 py-4 text-lg`}>Plan a campaign</a>
                <a href="#reports" className={`${buttonBase} ${buttonVariants.white} px-6 py-4 text-lg`}>See a sample report</a>
              </div>
            </div>
            <ReportPreview />
          </div>
        </header>

        <section aria-label="Highlights" className="bg-ink text-white">
          <div className={`${container} flex flex-wrap gap-x-12 gap-y-3 py-[22px] text-[17px]`}>
            <p><strong className="font-bold text-yellow">1.2 million</strong> three-wheelers registered in Sri Lanka in 2025</p>
            <p>Every route logged by GPS</p>
            <p>Designed, printed and fitted by our team</p>
          </div>
        </section>

        <Steps title="How a campaign works for your brand" steps={steps} />
        <VehiclePicker />

        <section id="reports" className={`${container} flex flex-col gap-10 py-24`}>
          <div className="flex max-w-[44rem] flex-col gap-4">
            <h2 className={heading}>Know where your ad went</h2>
            <p className="text-[19px] leading-normal text-asphalt">Outdoor ads usually come with a guess. Ours come with a report.</p>
          </div>
          <div className="flex flex-wrap gap-4">
            {reports.map((report) => (
              <div key={report.title} className="flex flex-[1_1_240px] flex-col gap-2.5 rounded-[20px] border-2 border-ink p-6">
                <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">{report.icon}</svg>
                <strong className="font-display text-2xl font-bold">{report.title}</strong>
                <span className="text-[17px] leading-normal text-asphalt">{report.body}</span>
              </div>
            ))}
          </div>
          <p className="max-w-[44rem] text-base leading-normal text-asphalt">
            Drivers share their location only during a campaign and only with consent. You see areas and totals, never a driver&apos;s live position.
          </p>
        </section>

        <ContactSection
          defaultAudience="brand"
          intro="Tell us what you want to promote and where. Our team will call you back."
        />
      </main>
      <SiteFooter />
    </>
  );
}
