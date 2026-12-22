import type { Metadata } from "next";
import { Configurator } from "@/components/brands/configurator";
import { BrandsFaq } from "@/components/brands/faq";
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
  { href: "#faq", label: "Questions" },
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
        <BrandsFaq />
        <ContactSection defaultAudience="brand" title="Tell us where you want to be seen" intro="What you are promoting, and where. Our team will call you back." />
      </main>
      <SiteFooter />
    </>
  );
}
