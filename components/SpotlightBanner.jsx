"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Info, Play, Plus, Sparkles, Star } from "lucide-react";
import { useCutline } from "./CutlineProvider";

const IMG_W1280 = "https://image.tmdb.org/t/p/w1280";
const IMG_W500 = "https://image.tmdb.org/t/p/w500";

export default function SpotlightBanner({ item, genreMap = {} }) {
  const { dict, isInWatchlist, toggleWatchlist, openTrailer } = useCutline();
  if (!item?.backdrop_path) return null;

  const mediaType = item.media_type === "tv" ? "tv" : "movie";
  const saved = isInWatchlist(item.id, mediaType);
  const genres = (item.genre_ids || [])
    .slice(0, 3)
    .map((id) => genreMap[id])
    .filter(Boolean);

  return (
    <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#120d22] min-h-[340px] sm:min-h-[380px] flex items-center group">
        <Image
          src={`${IMG_W1280}${item.backdrop_path}`}
          alt={item.title}
          fill
          sizes="(max-width: 1440px) 100vw, 1344px"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090414]/95 via-[#090414]/70 to-[#090414]/25 rtl:bg-gradient-to-l" />
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 20% 80%, rgba(232,0,84,0.45), transparent 55%)",
          }}
        />

        <div className="relative z-10 p-7 sm:p-12 max-w-xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e80054]/20 border border-[#ff2474]/40 text-xs font-bold text-[#ff70a4]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{dict.sections.spotlight}</span>
          </div>

          {item.logo_path ? (
            <div className="relative h-14 sm:h-16 w-56 sm:w-72">
              <Image
                src={`${IMG_W500}${item.logo_path}`}
                alt={item.title}
                fill
                sizes="288px"
                className="object-contain object-left rtl:object-right drop-shadow-[0_6px_20px_rgba(0,0,0,0.85)]"
              />
            </div>
          ) : (
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              {item.title}
            </h2>
          )}

          <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-semibold">
            {item.vote_average > 0 && (
              <span className="inline-flex items-center gap-1 text-[#f5c451] font-mono">
                <Star className="w-4 h-4 fill-[#f5c451]" />
                {item.vote_average.toFixed(1)}
              </span>
            )}
            {item.release_date && (
              <span className="text-[#d6cee8] font-mono">{item.release_date.slice(0, 4)}</span>
            )}
            {genres.map((g) => (
              <span key={g} className="px-2.5 py-0.5 rounded-full bg-white/10 text-white text-xs">
                {g}
              </span>
            ))}
          </div>

          {item.overview && (
            <p className="text-sm text-[#cec6e0] line-clamp-3 leading-relaxed">
              {item.overview}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() =>
                openTrailer({
                  title: item.title,
                  youtubeKey: item.trailer_key,
                  id: item.id,
                  media_type: mediaType,
                })
              }
              className="h-11 px-6 rounded-full bg-gradient-to-r from-[#e80054] to-[#ff2474] hover:brightness-110 text-white text-sm font-bold inline-flex items-center gap-2 shadow-[0_8px_28px_rgba(232,0,84,0.45)] cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{dict.hero.watchTrailer}</span>
            </button>
            <Link
              href={`/title/${mediaType}/${item.id}`}
              className="h-11 px-5 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <Info className="w-4 h-4" />
              <span>{dict.hero.moreInfo}</span>
            </Link>
            <button
              type="button"
              onClick={() => toggleWatchlist({ ...item, media_type: mediaType })}
              className="h-11 w-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer"
              aria-label={saved ? dict.hero.inList : dict.hero.addToList}
            >
              {saved ? <Check className="w-4 h-4 text-[#ff2474]" /> : <Plus className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
