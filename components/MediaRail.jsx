"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import MovieCard from "./MovieCard";
import { useCutline } from "./CutlineProvider";

export default function MediaRail({
  title,
  subtitle = "",
  items = [],
  genreMap = {},
  viewAllHref = "",
  showTypeBadge = true,
}) {
  const { dict, isRtl } = useCutline();
  const trackRef = useRef(null);

  if (!items || items.length === 0) return null;

  const scrollTrack = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.78, 320);
    // In RTL, negative scrollLeft advances toward the start/end depending on browser
    const delta = isRtl ? -direction * step : direction * step;
    el.scrollBy({ left: delta, behavior: "smooth" });
  };

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <section className="relative group/rail space-y-4">
      {/* Header */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex items-end justify-between gap-4">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-5 rounded-full bg-gradient-to-b from-[#ff2474] to-[#7c3aed] shrink-0" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight truncate">
              {title}
            </h2>
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#9990b0] ps-3.5">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="text-xs sm:text-sm font-bold text-[#c7bfd9] hover:text-[#ff2474] inline-flex items-center gap-1 transition-colors px-2 py-1"
            >
              <span>{dict.sections.viewAll}</span>
              <NextIcon className="w-4 h-4" />
            </Link>
          )}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-[#e80054] border border-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Scroll previous"
            >
              <PrevIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-[#e80054] border border-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Scroll next"
            >
              <NextIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Carousel Track */}
      <div className="max-w-[1440px] mx-auto">
        <div
          ref={trackRef}
          className="rail-fade flex gap-3.5 sm:gap-5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory px-5 sm:px-8 lg:px-12 scroll-px-5 sm:scroll-px-8 lg:scroll-px-12 pb-3 pt-2"
        >
          {items.map((item) => (
            <div
              key={`${item.media_type}-${item.id}`}
              className="w-[68vw] max-w-[275px] sm:w-[185px] md:w-[196px] lg:w-[206px] shrink-0 snap-start"
            >
              <MovieCard item={item} genreMap={genreMap} showTypeBadge={showTypeBadge} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
