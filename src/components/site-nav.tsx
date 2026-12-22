import Link from "next/link";
import { LogoMark } from "./logo";
import { buttonBase, buttonVariants, container, segment, segmentGroup } from "./ui";

type SiteNavProps = {
  audience: "brands" | "drivers";
  links: { href: string; label: string }[];
  cta: string;
};

const audiences = [
  { key: "brands", href: "/", label: "For brands" },
  { key: "drivers", href: "/drivers", label: "For drivers" },
] as const;

export function SiteNav({ audience, links, cta }: SiteNavProps) {
  return (
    <nav aria-label="Main" className="border-b-2 border-ink bg-white">
      <div className={`${container} flex flex-wrap items-center gap-x-6 gap-y-4 py-3`}>
        <Link href="/" className="flex items-center gap-2.5">
          <LogoMark />
          <span className="font-display text-[22px] font-extrabold tracking-[-0.02em]">WrapRoute</span>
        </Link>
        <div role="group" aria-label="Who is this for" className={segmentGroup}>
          {audiences.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              aria-current={item.key === audience ? "page" : undefined}
              className={`${segment(item.key === audience)} px-4 py-2 text-[15px]`}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-1">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="px-2.5 py-2 text-base font-semibold hover:text-asphalt">
              {link.label}
            </a>
          ))}
          <a href="#contact" className={`${buttonBase} ${buttonVariants.yellow} ml-2 px-[18px] py-2.5 text-base`}>
            {cta}
          </a>
        </div>
      </div>
    </nav>
  );
}
