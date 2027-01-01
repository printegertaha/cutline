"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Info, Play, Plus, Star } from "lucide-react";
import { useCutline } from "./CutlineProvider";

const IMG_W500 = "https://image.tmdb.org/t/p/w500";

export default function MovieCard({
  item,
  genreMap = {},
  priority = false,
  compact = false,
  showTypeBadge = true,
}) {
  const { dict, isInWatchlist, toggleWatchlist, setQuickView, openTrailer } = useCutline();
  if (!item?.id) return null;

  const mediaType = item.media_type === "tv" ? "tv" : "movie";
  const saved = isInWatchlist(item.id, mediaType);
  const year = item.release_date?.slice(0, 4) || "";
  const rating = item.vote_average > 0 ? item.vote_average.toFixed(1) : null;
  const genreNames = (item.genre_ids || [])
    .slice(0, 2)
    .map((gid) => genreMap[gid])
    .filter(Boolean);

  return (
    <article className="group/card relative flex flex-col gap-2.5 select-none">
      {/* Poster Frame */}
      <div className="relative aspect-[2/3] w-full rounded-2xl overflow-hidden bg-[#140e26] border border-white/[0.06] transition-all duration-300 ease-out group-hover/card:-translate-y-1.5 group-hover/card:border-[#ff2474]/60 group-hover/card:shadow-[0_18px_42px_rgba(232,0,84,0.28),0_0_0_1px_rgba(255,36,116,0.25)]">
        <Link
          href={`/title/${mediaType}/${item.id}`}
          className="block absolute inset-0 z-0"
          aria-label={item.title}
        >
          {item.poster_path ? (
            <Image
              src={`${IMG_W500}${item.poster_path}`}
              alt={item.title}
              fill
              priority={priority}
              sizes="(max-width: 640px) 46vw, (max-width: 1024px) 24vw, 210px"
              className="object-cover transition-transform duration-500 ease-out group-hover/card:scale-[1.07]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-4 text-center text-xs font-bold text-[#7c7396] bg-gradient-to-br from-[#19122e] to-[#0d081a]">
              {item.title}
            </div>
          )}

          {/* Subtle bottom readability scrim always */}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#07050e]/85 via-[#07050e]/25 to-transparent pointer-events-none" />
        </Link>

        {/* Top Minimal OSN+ Pills */}
        <div className="absolute top-2.5 inset-x-2.5 z-10 flex items-center justify-between gap-1.5 pointer-events-none">
          {showTypeBadge ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide bg-[#0b0618]/75 backdrop-blur-md border border-white/12 text-[#f0ecf8]">
              {mediaType === "tv" ? dict.card.tv : dict.card.movie}
            </span>
          ) : (
            <span />
          )}

          {rating && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#0b0618]/80 backdrop-blur-md border border-[#f5c451]/30 text-[#f5c451]">
              <Star className="w-3 h-3 fill-[#f5c451]" />
              {rating}
            </span>
          )}
        </div>

        {/* Netflix x OSN+ Interactive Hover Overlay */}
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#090414]/98 via-[#090414]/65 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2.5 sm:p-3.5 gap-2 pointer-events-none">
          {/* Quick Actions */}
          <div className="flex items-center justify-between gap-1.5 pointer-events-auto translate-y-2 group-hover/card:translate-y-0 transition-transform duration-300">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  openTrailer({
                    title: item.title,
                    id: item.id,
                    media_type: mediaType,
                  });
                }}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-r from-[#e80054] to-[#ff2474] hover:brightness-110 text-white flex items-center justify-center shadow-[0_6px_18px_rgba(232,0,84,0.5)] transition-transform hover:scale-105 cursor-pointer shrink-0"
                title={dict.card.trailer}
                aria-label={dict.card.trailer}
              >
                <Play className="w-3.5 h-3.5 fill-white ms-0.5" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  toggleWatchlist({ ...item, media_type: mediaType });
                }}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border backdrop-blur-md flex items-center justify-center transition-all hover:scale-105 cursor-pointer shrink-0 ${
                  saved
                    ? "bg-[#7c3aed]/40 border-[#a78bfa] text-white"
                    : "bg-white/12 hover:bg-white/22 border-white/20 text-white"
                }`}
                title={saved ? dict.card.remove : dict.card.add}
                aria-label={saved ? dict.card.remove : dict.card.add}
              >
                {saved ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#ff2474]" /> : <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              </button>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setQuickView({ id: item.id, media_type: mediaType });
              }}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 backdrop-blur-md text-white flex items-center justify-center transition-all hover:scale-105 cursor-pointer shrink-0"
              title={dict.card.quickView}
              aria-label={dict.card.quickView}
            >
              <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>

          {/* Genre tags & mini synopsis */}
          {!compact && (
            <div className="space-y-1.5 translate-y-2 group-hover/card:translate-y-0 transition-transform duration-300 delay-75">
              {genreNames.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {genreNames.map((gn) => (
                    <span
                      key={gn}
                      className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/10 text-[#efeaf8]"
                    >
                      {gn}
                    </span>
                  ))}
                </div>
              )}
              {item.overview && (
                <p className="text-[11px] leading-snug text-[#cbc3de] line-clamp-2">
                  {item.overview}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Clean Minimal Caption Below Poster */}
      <Link href={`/title/${mediaType}/${item.id}`} className="px-0.5 space-y-0.5 min-w-0">
        <h3 className="text-sm font-bold text-[#f3effa] group-hover/card:text-[#ff4d8c] transition-colors truncate leading-snug">
          {item.title}
        </h3>
        <div className="flex items-center gap-2 text-xs text-[#8f86a8] font-medium">
          {year && <span className="font-mono">{year}</span>}
          {year && genreNames[0] && <span className="w-1 h-1 rounded-full bg-white/25" />}
          {genreNames[0] && <span className="truncate">{genreNames[0]}</span>}
        </div>
      </Link>
    </article>
  );
}
