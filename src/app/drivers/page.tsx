import type { Metadata } from "next";
import { ContactSection } from "@/components/contact-section";
import { CampaignScreen, DrivingScreen, FittingScreen, PhoneFrame, PhotoCheckScreen } from "@/components/drivers/phone-screens";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { Steps } from "@/components/steps";
import { buttonBase, buttonVariants, container, heading, heroHeading } from "@/components/ui";
import { VehicleArt } from "@/components/vehicle-art";

export const metadata: Metadata = {
  title: { absolute: "WrapRoute for drivers" },
  description: "Earn extra from the roads you already drive.",
};

const links = [
  { href: "#how", label: "How it works" },
  { href: "#earn", label: "How you earn" },
  { href: "#app", label: "The app" },
  { href: "#faq", label: "Questions" },
];

const vehicles = ["Three-wheelers", "EV three-wheelers", "Rosa and mini buses", "Route buses", "Hire cars and vans"];

const steps = [
  { title: "Register your vehicle", body: "Tell us your vehicle and where you usually drive. We check it and set up your account." },
  { title: "Pick a campaign", body: "Brands that need your area show up in the app. Choose one you are happy to carry and reserve the sticker." },
  { title: "Get it fitted", body: "Book a time at our bay. Our team fits it with proper vinyl and removes it cleanly at the end." },
  { title: "Drive and earn", body: "Keep location on while you are out. Hours on the road count, and rush hours count more." },
];

const earnings = [
  { title: "Hours on the road", body: "Every hour you are out with location on counts toward your pay." },
  { title: "Rush hours count more", body: "Morning and evening rush hours pay a higher hourly rate, because more people see the ad." },
  { title: "Off time is not paid", body: "Switch location off whenever you like. Those hours, and parking at home overnight, are not counted." },
  { title: "Random photo checks", body: "Now and then, or if the vehicle stays in one place for a long time, the app asks for a photo of the vehicle and the ad." },
];

const appScreens = [
  { title: "Choose the brand", body: "Campaigns that match your vehicle and area. You decide which brand goes on your vehicle.", Screen: CampaignScreen },
  { title: "Book a fitting", body: "Pick a time at our bay. Fitting takes about an hour.", Screen: FittingScreen },
  { title: "Drive as normal", body: "Keep location on while you are out. The app shows the hours counted and when rush hour is on.", Screen: DrivingScreen },
];

const questions = [
  { q: "Will the sticker damage my paint?", a: "We use vehicle-grade vinyl and our own team fits and removes it, so it comes off cleanly at the end of the campaign." },
  { q: "Do I have to change my routes?", a: "No. Brands choose drivers who already cover their areas, so you keep driving the way you do now." },
  { q: "Can I choose which brand I carry?", a: "Yes. You only see campaigns that fit your vehicle, and you pick the one you want." },
  { q: "Can I switch my location off?", a: "Yes, any time. Hours with location off are not counted toward your pay. Brands see areas and totals, never your live position." },
  { q: "Why do you ask for photos?", a: "To show brands the ad is really out on the road. A photo check takes a minute in the app." },
  { q: "When do I get paid?", a: "Every month, for the hours counted that month. Rush hours count at a higher rate." },
];

export default function DriversPage() {
  return (
    <>
      <SiteNav audience="drivers" links={links} cta="Register" />
      <main>
        <header className="on-dark border-b-2 border-ink bg-ink text-white">
          <div className={`${container} flex flex-wrap items-center gap-12 pb-20 pt-[72px]`}>
            <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-6">
              <h1 className={heroHeading}>
                Earn <span className="text-yellow">extra</span> from the roads you already drive
              </h1>
              <p className="max-w-[34rem] text-xl leading-normal text-[#e6e6e1]">
                Pick a brand you like in the WrapRoute app, get the sticker fitted at our bay, and get paid for the hours you&apos;re out on the road.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href="#contact" className={`${buttonBase} ${buttonVariants.yellow} border-yellow px-6 py-4 text-lg`}>Register my vehicle</a>
                <a href="#how" className={`${buttonBase} border-white px-6 py-4 text-lg text-white hover:bg-ink-hover`}>How it works</a>
              </div>
            </div>
            <div
              role="img"
              aria-label="A three-wheeler with a sample coffee brand on its side panel"
              className="flex min-w-0 flex-[1_1_440px] flex-col items-center gap-3 rounded-3xl border-2 border-yellow bg-yellow px-4 pb-4 pt-8 text-ink"
            >
              <VehicleArt kind="tuk" body="#ffffff" showSide showRear={false} shadow={{ fill: "#141414", opacity: 0.15 }} />
              <span className="rounded-[10px] bg-ink px-3.5 py-2 text-[15px] font-bold text-white">Side panels · 8 weeks · your choice of brand</span>
            </div>
          </div>
        </header>

        <section aria-label="Vehicles we work with" className="border-b-2 border-ink bg-yellow">
          <div className={`${container} flex flex-wrap items-center gap-x-6 gap-y-3 py-[22px] text-[17px] font-bold`}>
            <span>We work with</span>
            {vehicles.map((vehicle) => (
              <span key={vehicle} className="rounded-[10px] border-2 border-ink px-3 py-1.5">{vehicle}</span>
            ))}
          </div>
        </section>

        <Steps title="Four steps, and you keep driving as usual" steps={steps} />

        <section id="earn" className="border-t-2 border-ink bg-yellow">
          <div className={`${container} flex flex-wrap items-center gap-12 py-24`}>
            <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-8">
              <div className="flex flex-col gap-4">
                <h2 className={heading}>How you earn</h2>
                <p className="text-[19px] leading-normal">
                  You are paid for the hours your vehicle is out on the road with the sticker on and location switched on. We pay monthly.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {earnings.map((item) => (
                  <div key={item.title} className="flex flex-col gap-2 rounded-[20px] border-2 border-ink bg-white p-[22px]">
                    <strong className="font-display text-[22px] font-bold leading-[1.15]">{item.title}</strong>
                    <span className="text-base leading-normal text-asphalt">{item.body}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-[0_1_290px] justify-center max-lg:mx-auto">
              <PhoneFrame>
                <PhotoCheckScreen />
              </PhoneFrame>
            </div>
          </div>
        </section>

        <section id="app" className="border-y-2 border-ink bg-kerb">
          <div className={`${container} flex flex-col gap-12 py-24`}>
            <div className="flex max-w-[44rem] flex-col gap-4">
              <h2 className={heading}>Everything in one app</h2>
              <p className="text-[19px] leading-normal text-asphalt">Find campaigns, book your fitting and see your progress. No paperwork to chase.</p>
            </div>
            <div className="flex flex-wrap justify-between gap-8 max-md:justify-center">
              {appScreens.map(({ title, body, Screen }) => (
                <figure key={title} className="flex flex-[0_1_290px] flex-col gap-4">
                  <PhoneFrame>
                    <Screen />
                  </PhoneFrame>
                  <figcaption className="flex flex-col gap-1">
                    <span className="font-display text-[22px] font-bold">{title}</span>
                    <span className="text-base leading-normal text-asphalt">{body}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className={`${container} flex flex-col gap-10 py-24`}>
          <h2 className={heading}>Questions drivers ask</h2>
          <div className="flex flex-wrap gap-4">
            {questions.map((item) => (
              <div key={item.q} className="flex flex-[1_1_440px] flex-col gap-2 rounded-[20px] border-2 border-ink p-6">
                <strong className="font-display text-[22px] font-bold">{item.q}</strong>
                <span className="text-[17px] leading-[1.55] text-asphalt">{item.a}</span>
              </div>
            ))}
          </div>
        </section>

        <ContactSection defaultAudience="driver" intro="Register your vehicle, or ask us anything. Our team will call you back." />
      </main>
      <SiteFooter />
    </>
  );
}
