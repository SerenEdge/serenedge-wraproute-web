import Link from "next/link";
import { site } from "@/lib/site";
import { LogoMark } from "./logo";
import { container } from "./ui";

export function SiteFooter() {
  return (
    <footer className="on-dark bg-ink text-white">
      <div className={`${container} flex flex-wrap items-center justify-between gap-4 py-8 text-[15px]`}>
        <span className="flex items-center gap-2.5">
          <LogoMark />
          <span className="font-display text-xl font-extrabold">WrapRoute</span>
        </span>
        <span className="flex gap-5">
          <Link href="/" className="underline">For brands</Link>
          <Link href="/drivers" className="underline">For drivers</Link>
        </span>
        <span className="text-fog">{site.location}</span>
      </div>
    </footer>
  );
}
