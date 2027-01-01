"use client";

import Link from "next/link";
import { useCutline } from "./CutlineProvider";
import CutlineLogo from "./CutlineLogo";

export default function Footer() {
  const { dict } = useCutline();

  const links = [
    { href: "/", label: dict.footer.links.home },
    { href: "/browse", label: dict.footer.links.browse },
    { href: "/browse?type=movie", label: dict.footer.links.movies },
    { href: "/browse?type=tv", label: dict.footer.links.tv },
    { href: "/browse?sortBy=primary_release_date.desc", label: dict.footer.links.trending },
    { href: "/watchlist", label: dict.footer.links.watchlist },
    { href: "/search", label: dict.footer.links.search },
  ];

  return (
    <footer className="relative mt-20 border-t border-white/[0.07] bg-gradient-to-b from-[#0b0618]/90 to-[#06030b]">
      {/* Subtle top glow line */}
      <div
        className="absolute top-0 inset-x-0 h-[1px] pointer-events-none opacity-60"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, #7c3aed 30%, #ff2474 50%, #7c3aed 70%, transparent 100%)",
        }}
      />

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 flex flex-col items-center text-center gap-6">
        <CutlineLogo />

        {/* Clean pipe-separated editorial link bar inspired by reference */}
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-y-2.5 text-sm font-semibold text-[#e6e1f2]"
        >
          {links.map((link, idx) => (
            <span key={link.href} className="inline-flex items-center">
              <Link
                href={link.href}
                className="px-3 sm:px-4 py-1 hover:text-[#ff2474] transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
              {idx < links.length - 1 && (
                <span className="h-3.5 w-[1px] bg-white/18" aria-hidden="true" />
              )}
            </span>
          ))}
        </nav>

        <p className="max-w-xl text-xs text-[#8f86a8] leading-relaxed">
          {dict.footer.attribution}
        </p>

        <p className="text-xs font-medium text-[#6f6789]" suppressHydrationWarning>
          {dict.footer.rights} © 2027
        </p>
      </div>
    </footer>
  );
}
