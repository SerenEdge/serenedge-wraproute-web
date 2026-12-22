import Link from "next/link";
import { site } from "@/lib/site";
import { LogoMark } from "./logo";
import { container } from "./ui";

export function SiteFooter() {
  return (
    <footer className="on-dark bg-lagoon-deep text-on-dark">
      <div className={`${container} flex flex-wrap items-center justify-between gap-4 py-8 text-[15px]`}>
        <span className="flex items-center gap-2">
          <LogoMark size={28} />
          <span className="font-display text-xl font-semibold">WrapRoute</span>
        </span>
        <span className="flex gap-6 pointer-coarse:-my-2 pointer-coarse:[&>a]:py-3.5 text-on-dark-secondary">
          <Link href="/" className="hover:text-on-dark">For brands</Link>
          <Link href="/drivers" className="hover:text-on-dark">For drivers</Link>
        </span>
        <span className="text-on-dark-muted">{site.location}</span>
      </div>
    </footer>
  );
}
