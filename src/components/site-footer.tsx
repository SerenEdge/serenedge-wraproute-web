import Link from "next/link";
import { site } from "@/lib/site";
import { Logo } from "./logo";
import { container } from "./ui";

export function SiteFooter() {
  return (
    <footer className="on-cocoa bg-cocoa text-cream">
      <div className={`${container} flex flex-wrap items-center justify-between gap-4 py-8 text-base`}>
        <Logo on="cocoa" width={152} />
        <span className="flex gap-6 font-semibold pointer-coarse:-my-2 pointer-coarse:[&>a]:py-3.5">
          <Link href="/" className="underline-offset-4 hover:underline">For brands</Link>
          <Link href="/drivers" className="underline-offset-4 hover:underline">For drivers</Link>
        </span>
        <span className="text-sand">{site.location}</span>
      </div>
    </footer>
  );
}
