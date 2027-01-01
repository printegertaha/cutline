"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Bookmark, Clock, Compass, Trash2 } from "lucide-react";
import { useCutline } from "@/components/CutlineProvider";
import MovieCard from "@/components/MovieCard";
import { PosterGridSkeleton } from "@/components/Skeletons";

export default function WatchlistPage() {
  const { watchlist, recent, clearWatchlist, clearRecent, hydrated, dict } = useCutline();
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("added");

  const filteredList = useMemo(() => {
    let arr = [...watchlist];
    if (typeFilter !== "all") arr = arr.filter((x) => x.media_type === typeFilter);
    if (sortBy === "rating") {
      arr.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    } else {
      arr.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
    }
    return arr;
  }, [watchlist, typeFilter, sortBy]);

  return (
    <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20 space-y-14">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ff5c93]">
            <Bookmark className="w-4 h-4 fill-[#ff2474]" />
            <span>{watchlist.length} {dict.watchlist.itemsCount}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white">
            {dict.watchlist.title}
          </h1>
          <p className="text-sm sm:text-base text-[#a49cb9] max-w-2xl">
            {dict.watchlist.subtitle}
          </p>
        </div>

        {watchlist.length > 0 && (
          <button
            type="button"
            onClick={clearWatchlist}
            className="h-10 px-4 rounded-full bg-white/[0.06] hover:bg-red-500/20 border border-white/10 hover:border-red-400/50 text-sm font-semibold text-[#e6e1f2] hover:text-red-200 inline-flex items-center gap-2 transition-colors self-start md:self-auto cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{dict.watchlist.clearAll}</span>
          </button>
        )}
      </div>

      {/* Filters */}
      {hydrated && watchlist.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {[
              { id: "all", label: dict.browse.allTypes },
              { id: "movie", label: dict.browse.movies },
              { id: "tv", label: dict.browse.tv },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id)}
                className={`h-9 px-4 rounded-full text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                  typeFilter === t.id
                    ? "bg-gradient-to-r from-[#e80054] to-[#7c3aed] border-transparent text-white"
                    : "bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.08] text-[#cbc3de]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            {[
              { id: "added", label: dict.watchlist.sortAdded },
              { id: "rating", label: dict.watchlist.sortRating },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSortBy(s.id)}
                className={`h-9 px-4 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  sortBy === s.id
                    ? "bg-white/15 border-white/25 text-white"
                    : "bg-white/[0.04] border-white/[0.08] text-[#a49cb9] hover:text-white"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Watchlist Grid */}
      {!hydrated ? (
        <PosterGridSkeleton count={6} />
      ) : filteredList.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
          {filteredList.map((item) => (
            <MovieCard key={`${item.media_type}-${item.id}`} item={item} />
          ))}
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-12 sm:p-16 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#e80054]/15 border border-[#ff2474]/30 flex items-center justify-center text-[#ff2474]">
            <Bookmark className="w-7 h-7" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            {dict.watchlist.emptyTitle}
          </h2>
          <p className="text-sm text-[#a49cb9] max-w-md mx-auto">
            {dict.watchlist.emptyDesc}
          </p>
          <Link
            href="/browse"
            className="h-12 px-7 rounded-full bg-gradient-to-r from-[#e80054] to-[#7c3aed] text-white text-sm font-bold inline-flex items-center gap-2 hover:brightness-110 transition-all"
          >
            <Compass className="w-4 h-4" />
            <span>{dict.watchlist.exploreNow}</span>
          </Link>
        </div>
      )}

      {/* Recently Viewed */}
      {hydrated && recent.length > 0 && (
        <section className="space-y-6 pt-6 border-t border-white/[0.08]">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-[#a78bfa]" />
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                {dict.watchlist.recentlyTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={clearRecent}
              className="text-xs font-bold text-[#a49cb9] hover:text-[#ff5c93] cursor-pointer transition-colors"
            >
              {dict.watchlist.clearRecent}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
            {recent.map((item) => (
              <MovieCard key={`recent-${item.media_type}-${item.id}`} item={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
