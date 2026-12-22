import type { Metadata } from "next";
import { ContactSection } from "@/components/contact-section";
import { AppDemo } from "@/components/drivers/app-demo";
import { EarningsDay } from "@/components/drivers/earnings-day";
import { Faq } from "@/components/drivers/faq";
import { DriversHero } from "@/components/drivers/hero";
import { DriversHowItWorks } from "@/components/drivers/how-it-works";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";

export const metadata: Metadata = {
  title: { absolute: "WrapRoute for drivers" },
  description: "Earn extra from the roads you already drive. You are paid for the hours tracking is on.",
};

const links = [
  { href: "#how", label: "How it works" },
  { href: "#earn", label: "How you earn" },
  { href: "#app", label: "The app" },
  { href: "#faq", label: "Questions" },
] as const;

export default function DriversPage() {
  return (
    <>
      <SiteNav audience="drivers" links={[...links]} cta="Register" />
      <main>
        <DriversHero />
        <DriversHowItWorks />
        <EarningsDay />
        <AppDemo />
        <Faq />
        <ContactSection defaultAudience="driver" title="Put your vehicle to work" intro="Register it here, or ask us anything. Our team will call you back." />
      </main>
      <SiteFooter />
    </>
  );
}
