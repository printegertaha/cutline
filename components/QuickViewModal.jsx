"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Play, Plus, Star, X } from "lucide-react";
import { useCutline } from "./CutlineProvider";
import { attachLightDismissFallback, closeDialogSmoothly } from "@/lib/dialog";

const IMG_BASE = "https://image.tmdb.org/t/p";

export default function QuickViewModal() {
  const {
    quickView,
    setQuickView,
    dict,
    lang,
    isInWatchlist,
    toggleWatchlist,
    openTrailer,
  } = useCutline();

  const dialogRef = useRef(null);
  const [cache, setCache] = useState({ key: null, data: null });
  const currentKey = quickView ? `${quickView.media_type}-${quickView.id}-${lang}` : null;
  const data = currentKey && cache.key === currentKey ? cache.data : null;
  const loading = Boolean(currentKey && cache.key !== currentKey);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (quickView) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      closeDialogSmoothly(dialog);
    }
  }, [quickView]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (e) => {
      e.preventDefault();
      setQuickView(null);
    };
    const onClose = () => {
      dialog.returnValue = "";
      setQuickView(null);
    };
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("close", onClose);
    const detach = attachLightDismissFallback(dialog, () => setQuickView(null));
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("close", onClose);
      detach();
    };
  }, [setQuickView]);

  useEffect(() => {
    if (!quickView || !currentKey) return;
    let active = true;
    fetch(`/api/details?type=${quickView.media_type}&id=${quickView.id}&lang=${lang}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setCache({ key: currentKey, data: d });
      })
      .catch(() => {
        if (active) setCache({ key: currentKey, data: null });
      });
    return () => {
      active = false;
    };
  }, [quickView, lang, currentKey]);

  const saved = quickView ? isInWatchlist(quickView.id, quickView.media_type) : false;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label={data?.title || dict.card.quickView}
      className="cutline-dialog w-full max-w-[820px]"
    >
      {quickView && (
        <div className="rounded-3xl bg-[#100b20] border border-white/[0.12] shadow-[0_32px_100px_rgba(0,0,0,0.9)] overflow-hidden max-h-[88vh] overflow-y-auto">
          {/* Close button */}
          <button
            type="button"
            onClick={() => setQuickView(null)}
            className="absolute top-4 end-4 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-[#e80054] backdrop-blur-md border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label={dict.search.close}
          >
            <X className="w-5 h-5" />
          </button>

          {loading || !data ? (
            <div>
              <div className="aspect-[16/8.5] w-full skeleton" />
              <div className="p-6 space-y-4">
                <div className="h-8 w-2/3 rounded-xl skeleton" />
                <div className="h-4 w-1/3 rounded skeleton" />
                <div className="space-y-2">
                  <div className="h-4 w-full rounded skeleton" />
                  <div className="h-4 w-4/5 rounded skeleton" />
                </div>
              </div>
            </div>
          ) : (
            <div>
              {/* Backdrop Hero */}
              <div className="relative aspect-[16/8.5] w-full bg-[#090514] overflow-hidden">
                {data.backdrop_path || data.poster_path ? (
                  <Image
                    src={`${IMG_BASE}/w1280${data.backdrop_path || data.poster_path}`}
                    alt={data.title}
                    fill
                    sizes="(max-width: 820px) 100vw, 820px"
                    className="object-cover"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-[#100b20] via-[#100b20]/45 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col gap-3">
                  {data.logo_path ? (
                    <div className="relative h-14 sm:h-16 w-56 sm:w-72">
                      <Image
                        src={`${IMG_BASE}/w500${data.logo_path}`}
                        alt={data.title}
                        fill
                        sizes="288px"
                        className="object-contain object-start drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
                      />
                    </div>
                  ) : (
                    <h2 className="text-2xl sm:text-4xl font-black text-white drop-shadow-lg">
                      {data.title}
                    </h2>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-semibold">
                    {data.vote_average > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f5c451]/15 text-[#f5c451] border border-[#f5c451]/30 font-mono">
                        <Star className="w-3.5 h-3.5 fill-[#f5c451]" />
                        {data.vote_average.toFixed(1)}
                      </span>
                    )}
                    {data.release_date && (
                      <span className="px-2.5 py-1 rounded-full bg-white/10 text-white font-mono">
                        {data.release_date.slice(0, 4)}
                      </span>
                    )}
                    {data.certification && (
                      <span className="px-2 py-0.5 rounded border border-white/25 text-[#e6e1f2] font-mono text-xs">
                        {data.certification}
                      </span>
                    )}
                    {data.media_type === "tv" && data.number_of_seasons > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-white/10 text-[#d9d2ec]">
                        {data.number_of_seasons} {dict.details.seasons}
                      </span>
                    )}
                    {data.media_type === "movie" && data.runtime > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-white/10 text-[#d9d2ec] font-mono">
                        {data.runtime} {dict.details.minutes}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 sm:p-8 space-y-5">
                {/* Action Row */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      openTrailer({
                        title: data.title,
                        youtubeKey: data.videos?.[0]?.key || null,
                        videos: data.videos || [],
                      })
                    }
                    className="h-11 px-6 rounded-full bg-gradient-to-r from-[#e80054] to-[#ff2474] hover:brightness-110 text-white text-sm font-bold inline-flex items-center gap-2 shadow-[0_8px_28px_rgba(232,0,84,0.45)] transition-all cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>{dict.details.trailer}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWatchlist(data)}
                    className={`h-11 px-5 rounded-full text-sm font-bold inline-flex items-center gap-2 border transition-all cursor-pointer ${
                      saved
                        ? "bg-[#7c3aed]/25 border-[#9d4edd]/60 text-white"
                        : "bg-white/[0.08] hover:bg-white/[0.15] border-white/15 text-white"
                    }`}
                  >
                    {saved ? <Check className="w-4 h-4 text-[#ff2474]" /> : <Plus className="w-4 h-4" />}
                    <span>{saved ? dict.details.inWatchlist : dict.details.addToList}</span>
                  </button>

                  <Link
                    href={`/title/${data.media_type}/${data.id}`}
                    onClick={() => setQuickView(null)}
                    className="h-11 px-5 rounded-full bg-white text-[#0b0618] hover:bg-[#f2edf9] text-sm font-bold inline-flex items-center gap-1.5 transition-all ms-auto"
                  >
                    <span>{dict.details.openFullPage}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>

                {data.tagline && (
                  <p className="text-sm font-semibold text-[#ff5c93] italic">
                    &ldquo;{data.tagline}&rdquo;
                  </p>
                )}

                <p className="text-sm sm:text-base text-[#cbc3de] leading-relaxed">
                  {data.overview || dict.card.noOverview}
                </p>

                {data.genres?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {data.genres.map((g) => (
                      <Link
                        key={g.id}
                        href={`/browse?type=${data.media_type}&genre=${g.id}`}
                        onClick={() => setQuickView(null)}
                        className="px-3 py-1 rounded-full text-xs font-semibold bg-white/[0.06] hover:bg-[#e80054]/20 border border-white/[0.08] hover:border-[#ff2474]/40 text-[#e4dff0] transition-colors"
                      >
                        {g.name}
                      </Link>
                    ))}
                  </div>
                )}

                {data.cast?.length > 0 && (
                  <div className="pt-2 border-t border-white/[0.08]">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#958cb0] mb-3">
                      {dict.details.cast}
                    </div>
                    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                      {data.cast.slice(0, 8).map((person) => (
                        <Link
                          key={person.id}
                          href={`/person/${person.id}`}
                          onClick={() => setQuickView(null)}
                          className="flex flex-col items-center gap-1.5 w-16 shrink-0 group text-center"
                        >
                          <div className="relative w-14 h-14 rounded-full overflow-hidden bg-[#1a1330] border border-white/10 group-hover:border-[#ff2474] transition-colors">
                            {person.profile_path && (
                              <Image
                                src={`${IMG_BASE}/w185${person.profile_path}`}
                                alt={person.name}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <span className="text-[11px] font-semibold text-[#d9d2ec] group-hover:text-white line-clamp-2 leading-tight">
                            {person.name}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
