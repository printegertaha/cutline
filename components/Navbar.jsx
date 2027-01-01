"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Bookmark, Globe, Menu, Search, X } from "lucide-react";
import CutlineLogo from "./CutlineLogo";
import { useCutline } from "./CutlineProvider";

export default function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { dict, lang, langSwitching, toggleLang, setSearchOpen, watchlist, hydrated } = useCutline();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // بنحدد أنهي لينك في الناف بار يتعمل عليه فوكاس على حسب الصفحة ونوع المحتوى في الرابط
  const currentType = pathname === "/browse" ? searchParams.get("type") : null;
  const isMoviesActive = pathname === "/browse" && currentType === "movie";
  const isTvActive = pathname === "/browse" && currentType === "tv";

  const navLinks = [
    { href: "/", label: dict.nav.home, match: () => pathname === "/" },
    { href: "/browse?type=movie", label: dict.nav.movies, match: () => isMoviesActive },
    { href: "/browse?type=tv", label: dict.nav.tv, match: () => isTvActive },
    { href: "/watchlist", label: dict.nav.watchlist, match: () => pathname === "/watchlist", badge: hydrated ? watchlist.length : 0 },
    { href: "/about", label: dict.nav.about, match: () => pathname === "/about" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#090514]/82 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
            : "bg-gradient-to-b from-[#07050e]/92 via-[#07050e]/55 to-transparent border-b border-transparent"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12 h-[66px] sm:h-[70px] flex items-center justify-between gap-2 sm:gap-4">
          {/* اللوجو واللينكات الأساسية */}
          <div className="flex items-center gap-6 lg:gap-9 min-w-0">
            <Link
              href="/"
              className="shrink-0 rounded-lg focus-visible:outline-[#ff2474] transition-transform hover:scale-[1.03]"
              aria-label="Cutline Home"
            >
              <CutlineLogo />
            </Link>

            <nav className="hidden md:flex items-center gap-1 lg:gap-2" aria-label="Main navigation">
              {navLinks.map((item) => {
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative px-3.5 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                      active
                        ? "text-white bg-white/10"
                        : "text-[#c4bcd8] hover:text-white hover:bg-white/[0.06]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-[#ff2474] to-[#7c3aed] text-[11px] font-bold text-white flex items-center justify-center leading-none">
                        {item.badge}
                      </span>
                    )}
                    {active && (
                      <span className="absolute bottom-0 inset-x-4 h-[2px] rounded-full bg-gradient-to-r from-[#ff2474] to-[#7c3aed]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* أزرار البحث واللغة والموبايل */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* زرار البحث السريع (Ctrl+K أو Cmd+K) */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="h-9 w-9 sm:w-auto sm:h-10 sm:px-4 rounded-full bg-white/[0.07] hover:bg-white/[0.13] border border-white/[0.1] hover:border-[#ff2474]/50 text-[#d8d2e8] hover:text-white flex items-center justify-center sm:gap-2.5 transition-all cursor-pointer group"
              aria-label={dict.nav.search}
            >
              <Search className="w-4 h-4 text-[#ff2474] transition-transform group-hover:scale-110" />
              <span className="hidden lg:inline text-sm font-medium text-[#b5add0] group-hover:text-white">
                {dict.search.shortcutHint}
              </span>
              <kbd className="hidden xl:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-[#a49cb9] bg-black/35 rounded border border-white/10">
                ⌘K
              </kbd>
            </button>

            {/* Watchlist Quick Icon (Mobile) */}
            <Link
              href="/watchlist"
              className="relative md:hidden h-9 w-9 rounded-full bg-white/[0.07] hover:bg-white/[0.13] border border-white/[0.1] flex items-center justify-center text-white transition-colors"
              aria-label={dict.nav.watchlist}
            >
              <Bookmark className="w-4 h-4" />
              {hydrated && watchlist.length > 0 && (
                <span className="absolute -top-1 -end-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#ff2474] text-[10px] font-bold flex items-center justify-center">
                  {watchlist.length}
                </span>
              )}
            </Link>

            {/* تبديل اللغة عربي / إنجليزي */}
            <button
              type="button"
              onClick={toggleLang}
              disabled={langSwitching}
              className="h-9 px-2.5 sm:h-10 sm:px-3 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.1] hover:border-white/25 text-xs sm:text-sm font-bold text-white flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait"
              title={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            >
              {langSwitching ? (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-[#a78bfa] border-t-transparent animate-spin" />
              ) : (
                <Globe className="w-4 h-4 text-[#a78bfa]" />
              )}
              <span>{lang === "ar" ? "EN" : "عربي"}</span>
            </button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden h-9 w-9 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.1] flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden bg-[#06030c]/85 backdrop-blur-xl pt-24 px-6 animate-fade-up"
          onClick={() => setMobileOpen(false)}
        >
          <nav
            className="flex flex-col gap-2 max-w-sm mx-auto"
            onClick={(e) => e.stopPropagation()}
            aria-label="Mobile navigation"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.07] text-lg font-semibold text-white transition-colors"
              >
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ff2474] text-xs font-bold">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
            <Link
              href="/search"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#e80054]/20 to-[#7c3aed]/20 border border-[#ff2474]/30 text-lg font-semibold text-white"
            >
              <span>{dict.nav.search}</span>
              <Search className="w-5 h-5 text-[#ff2474]" />
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
