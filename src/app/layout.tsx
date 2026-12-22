import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SmoothScroll } from "@/components/motion/smooth-scroll";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "WrapRoute", template: "%s | WrapRoute" },
  description:
    "Vehicle advertising on Sri Lanka's streets, with every route logged by GPS.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${figtree.variable}`}>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
