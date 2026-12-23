import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { site } from "@/lib/site";

// Headlines, numbers, labels and everything printed on a vehicle. One weight, by the brand kit.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: "800",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

// Only downloaded when a page has words in these scripts
const sinhala = Noto_Sans_Sinhala({
  variable: "--font-sinhala",
  subsets: ["sinhala"],
  weight: "900",
  preload: false,
});

const tamil = Noto_Sans_Tamil({
  variable: "--font-tamil",
  subsets: ["tamil"],
  weight: "900",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "WrapRoute", template: "%s | WrapRoute" },
  description:
    "Vehicle advertising on Sri Lanka's streets, with every route logged by GPS.",
};

// The nav's dark cocoa, so the browser bar and the nav read as one
export const viewport: Viewport = { themeColor: "#D9231C" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${figtree.variable} ${sinhala.variable} ${tamil.variable}`}>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
