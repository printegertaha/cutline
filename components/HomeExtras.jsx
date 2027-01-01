"use client";

import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { useCutline } from "./CutlineProvider";
import MediaRail from "./MediaRail";

export function QuickGenreStrip({ genres = [] }) {
  const { dict } = useCutline();
  if (!genres.length) return null;

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 -mt-6 relative z-20">
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-2">
        <Link
          href="/browse"
          className="shrink-0 h-10 px-4 rounded-full bg-gradient-to-r from-[#e80054] to-[#7c3aed] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-[0_8px_24px_rgba(232,0,84,0.35)] hover:brightness-110 transition-all"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{dict.browse.filters}</span>
        </Link>

        {genres.slice(0, 14).map((g) => (
          <Link
            key={g.id}
            href={`/browse?type=movie&genre=${g.id}`}
            className="shrink-0 h-10 px-4 rounded-full glass-panel hover:bg-white/[0.12] hover:border-[#ff2474]/50 text-[#e4dff0] hover:text-white text-xs sm:text-sm font-semibold inline-flex items-center transition-all whitespace-nowrap"
          >
            {g.name}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function PersonalRails({ genreMap = {} }) {
  const { watchlist, recent, hydrated, dict } = useCutline();
  if (!hydrated) return null;

  return (
    <>
      {watchlist.length > 0 && (
        <MediaRail
          title={dict.sections.yourWatchlist}
          items={watchlist}
          genreMap={genreMap}
          viewAllHref="/watchlist"
        />
      )}
      {recent.length > 0 && (
        <MediaRail
          title={dict.sections.recentlyViewed}
          items={recent}
          genreMap={genreMap}
        />
      )}
    </>
  );
}
