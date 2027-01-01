"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Pause,
  Play,
  Plus,
  Star,
} from "lucide-react";
import { useCutline } from "./CutlineProvider";
import { formatRuntime } from "@/lib/format";

const IMG_ORIG = "https://image.tmdb.org/t/p/original";
const IMG_W500 = "https://image.tmdb.org/t/p/w500";
const SLIDE_MS = 7500;

export default function HeroBillboard({ items = [], genreMap = {} }) {
  const { dict, lang, isRtl, isInWatchlist, toggleWatchlist, openTrailer } = useCutline();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = items.length;
  const active = items[index] || items[0];

  useEffect(() => {
    if (count <= 1 || paused) return;
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, SLIDE_MS);
    return () => clearInterval(t);
  }, [count, paused]);

  if (!active) return null;

  const mediaType = active.media_type === "tv" ? "tv" : "movie";
  const saved = isInWatchlist(active.id, mediaType);
  const year = active.release_date?.slice(0, 4);
  const genres = (active.genre_ids || [])
    .slice(0, 3)
    .map((id) => genreMap[id])
    .filter(Boolean);

  const goPrev = () => setIndex((i) => (i - 1 + count) % count);
  const goNext = () => setIndex((i) => (i + 1) % count);

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <section
      className="relative w-full h-[84vh] min-h-[580px] max-h-[840px] overflow-hidden bg-[#07050e]"
      aria-label={dict.hero.featured}
    >
      {/* Crossfading Full-Bleed Backdrops */}
      {items.map((slide, i) => {
        const isCurrent = i === index;
        return (
          <div
            key={`${slide.media_type}-${slide.id}`}
            className={`absolute inset-0 transition-all duration-1000 ease-out ${
              isCurrent ? "opacity-100 scale-100" : "opacity-0 scale-[1.04] pointer-events-none"
            }`}
            aria-hidden={!isCurrent}
          >
            {slide.backdrop_path && (
              <Image
                src={`${IMG_ORIG}${slide.backdrop_path}`}
                alt={slide.title}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover object-top"
              />
            )}
          </div>
        );
      })}

      {/* OSN+ Editorial Scrim Gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#07050e] via-[#07050e]/45 to-[#07050e]/35 pointer-events-none" />
      <div
        className={`absolute inset-0 pointer-events-none ${
          isRtl
            ? "bg-gradient-to-l from-[#07050e]/95 via-[#07050e]/55 to-transparent"
            : "bg-gradient-to-r from-[#07050e]/95 via-[#07050e]/55 to-transparent"
        }`}
      />
      {/* Subtle OSN+ Magenta/Violet Atmospheric Glow */}
      <div
        className="absolute -bottom-24 start-[-10%] w-[55vw] h-[360px] rounded-full blur-[120px] opacity-30 pointer-events-none"
        style={{ background: "radial-gradient(circle, #e80054 0%, #7c3aed 60%, transparent 100%)" }}
      />

      {/* Main Content */}
      <div className="relative z-10 h-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col justify-end pb-14 sm:pb-20">
        <div
          key={`${active.media_type}-${active.id}`}
          className="max-w-2xl space-y-4 sm:space-y-5 animate-fade-up"
        >
          {/* Minimal Editorial Index Label */}
          <div className="flex items-center gap-3 text-xs font-bold tracking-[0.14em] uppercase text-[#e6e1f2]">
            <span className="w-7 h-[2px] rounded-full bg-gradient-to-r from-[#ff2474] to-[#7c3aed]" />
            <span className="font-mono text-[#ff5c93]">
              {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <span className="text-white/35">·</span>
            <span>{mediaType === "tv" ? dict.card.tv : dict.card.movie}</span>
          </div>

          {/* Transparent Title Logo or Bold Display Heading */}
          {active.logo_path ? (
            <div className="relative h-16 sm:h-24 md:h-28 w-[260px] sm:w-[390px] md:w-[460px]">
              <Image
                src={`${IMG_W500}${active.logo_path}`}
                alt={active.title}
                fill
                priority
                sizes="(max-width: 640px) 260px, 460px"
                className={`object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.9)] ${
                  isRtl ? "object-right" : "object-left"
                }`}
              />
            </div>
          ) : (
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.08] tracking-tight drop-shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
              {active.title}
            </h1>
          )}

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm font-semibold text-[#e6e1f2]">
            {active.vote_average > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f5c451]/15 border border-[#f5c451]/35 text-[#f5c451] font-mono">
                <Star className="w-3.5 h-3.5 fill-[#f5c451]" />
                {active.vote_average.toFixed(1)}
              </span>
            )}
            {year && <span className="font-mono text-white">{year}</span>}
            {mediaType === "movie" && active.runtime > 0 && (
              <span className="text-[#c5bdd9]">{formatRuntime(active.runtime, lang)}</span>
            )}
            {mediaType === "tv" && active.number_of_seasons > 0 && (
              <span className="text-[#c5bdd9]">
                {active.number_of_seasons} {dict.details.seasons}
              </span>
            )}
            {genres.map((g) => (
              <span
                key={g}
                className="px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/10 text-xs text-[#e6e1f2]"
              >
                {g}
              </span>
            ))}
          </div>

          {/* Synopsis */}
          {active.overview && (
            <p className="text-sm sm:text-base text-[#d2cbe3] leading-relaxed line-clamp-3 max-w-xl drop-shadow">
              {active.overview}
            </p>
          )}

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                openTrailer({
                  title: active.title,
                  youtubeKey: active.trailer_key,
                  id: active.id,
                  media_type: mediaType,
                })
              }
              className="h-12 px-7 rounded-full bg-gradient-to-r from-[#e80054] to-[#ff2474] hover:brightness-110 text-white text-sm sm:text-base font-bold inline-flex items-center gap-2.5 shadow-[0_10px_32px_rgba(232,0,84,0.5)] transition-all hover:scale-[1.03] cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{dict.hero.watchTrailer}</span>
            </button>

            <Link
              href={`/title/${mediaType}/${active.id}`}
              className="h-12 px-6 rounded-full bg-white/[0.12] hover:bg-white/[0.2] backdrop-blur-md border border-white/20 text-white text-sm sm:text-base font-bold inline-flex items-center gap-2 transition-all hover:scale-[1.03]"
            >
              <Info className="w-4 h-4" />
              <span>{dict.hero.moreInfo}</span>
            </Link>

            <button
              type="button"
              onClick={() => toggleWatchlist({ ...active, media_type: mediaType })}
              className={`h-12 px-5 rounded-full backdrop-blur-md border text-sm font-bold inline-flex items-center gap-2 transition-all hover:scale-[1.03] cursor-pointer ${
                saved
                  ? "bg-[#7c3aed]/35 border-[#a78bfa] text-white"
                  : "bg-white/[0.08] hover:bg-white/[0.16] border-white/15 text-white"
              }`}
              aria-label={saved ? dict.hero.inList : dict.hero.addToList}
            >
              {saved ? <Check className="w-4 h-4 text-[#ff2474]" /> : <Plus className="w-4 h-4" />}
              <span className="hidden sm:inline">
                {saved ? dict.hero.inList : dict.hero.addToList}
              </span>
            </button>
          </div>
        </div>

        {/* Bottom Controls: Slide Indicators + Pause/Play + Arrows */}
        {count > 1 && (
          <div className="mt-8 sm:mt-0 sm:absolute sm:bottom-10 sm:end-8 lg:end-12 flex items-center gap-3">
            {/* Progress dots */}
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured slides">
              {items.map((slide, i) => {
                const isCurrent = i === index;
                return (
                  <button
                    key={`dot-${slide.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={slide.title}
                    onClick={() => setIndex(i)}
                    className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-300 cursor-pointer ${
                      isCurrent ? "w-10 bg-white/25" : "w-2 bg-white/30 hover:bg-white/55"
                    }`}
                  >
                    {isCurrent && (
                      <span
                        key={`${index}-${paused}`}
                        className="absolute inset-0 bg-gradient-to-r from-[#ff2474] to-[#9d4edd] hero-progress-bar"
                        style={
                          paused
                            ? { transform: "scaleX(0.45)" }
                            : { animation: `cutline-progress ${SLIDE_MS}ms linear forwards` }
                        }
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.18] backdrop-blur-md border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label={paused ? dict.hero.playAuto : dict.hero.pauseAuto}
                title={paused ? dict.hero.playAuto : dict.hero.pauseAuto}
              >
                {paused ? <Play className="w-3.5 h-3.5 fill-white" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={goPrev}
                className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.18] backdrop-blur-md border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label={dict.hero.prevSlide}
              >
                <PrevIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.18] backdrop-blur-md border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label={dict.hero.nextSlide}
              >
                <NextIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
