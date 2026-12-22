import type { Metadata } from "next";
import { Configurator } from "@/components/brands/configurator";
import { BrandsHero } from "@/components/brands/hero";
import { BrandsHowItWorks } from "@/components/brands/how-it-works";
import { SampleReport } from "@/components/brands/sample-report";
import { ContactSection } from "@/components/contact-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";

export const metadata: Metadata = {
  title: { absolute: "WrapRoute for brands" },
};

const links = [
  { href: "#how", label: "How it works" },
  { href: "#vehicles", label: "Vehicles" },
  { href: "#reports", label: "Reports" },
] as const;

export default function BrandsPage() {
  return (
    <>
      <SiteNav audience="brands" links={[...links]} cta="Plan a campaign" />
      <main>
        <BrandsHero />
        <BrandsHowItWorks />
        <Configurator />
        <SampleReport />
        <ContactSection defaultAudience="brand" intro="Tell us what you want to promote and where. Our team will call you back." />
      </main>
      <SiteFooter />
    </>
  );
}
