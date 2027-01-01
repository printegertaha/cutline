"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight, Flame, Star } from "lucide-react";
import { useCutline } from "./CutlineProvider";

const IMG_W500 = "https://image.tmdb.org/t/p/w500";

export default function Top10Rail({ items = [] }) {
  const { dict, isRtl } = useCutline();
  const trackRef = useRef(null);

  if (!items.length) return null;

  const scrollTrack = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.78, 320);
    const delta = isRtl ? -direction * step : direction * step;
    el.scrollBy({ left: delta, behavior: "smooth" });
  };

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <section className="relative space-y-5">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex items-end justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2.5">
            <Flame className="w-6 h-6 text-[#ff2474]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {dict.sections.top10}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#9990b0] ps-8">{dict.sections.top10Sub}</p>
        </div>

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

      <div className="max-w-[1440px] mx-auto">
        <div
          ref={trackRef}
          className="rail-fade flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory px-5 sm:px-8 lg:px-12 pb-4 pt-2"
        >
          {items.slice(0, 10).map((item, idx) => {
            const rank = idx + 1;
            const mediaType = item.media_type === "tv" ? "tv" : "movie";
            return (
              <Link
                key={`top-${mediaType}-${item.id}`}
                href={`/title/${mediaType}/${item.id}`}
                className="group/top relative flex items-end shrink-0 snap-start w-[215px] sm:w-[245px] pt-2"
              >
                {/* Giant Outlined Rank Number */}
                <span
                  aria-hidden="true"
                  className="top10-number text-[110px] sm:text-[132px] font-black select-none -me-7 sm:-me-8 z-0 leading-none"
                >
                  {rank}
                </span>

                {/* Poster */}
                <div className="relative z-10 w-[140px] sm:w-[162px] aspect-[2/3] rounded-2xl overflow-hidden bg-[#140e26] border border-white/10 transition-all duration-300 ease-out group-hover/top:-translate-y-2 group-hover/top:border-[#ff2474]/70 group-hover/top:shadow-[0_18px_40px_rgba(232,0,84,0.32)]">
                  {item.poster_path && (
                    <Image
                      src={`${IMG_W500}${item.poster_path}`}
                      alt={item.title}
                      fill
                      sizes="162px"
                      className="object-cover transition-transform duration-500 group-hover/top:scale-[1.06]"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#07050e]/95 via-[#07050e]/60 to-transparent">
                    <div className="text-xs font-bold text-white truncate">{item.title}</div>
                    {item.vote_average > 0 && (
                      <div className="flex items-center gap-1 mt-0.5 text-[11px] font-mono text-[#f5c451]">
                        <Star className="w-3 h-3 fill-[#f5c451]" />
                        {item.vote_average.toFixed(1)}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
