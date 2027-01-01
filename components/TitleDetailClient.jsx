"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  DollarSign,
  Film,
  Globe,
  Layers,
  Play,
  Plus,
  Share2,
  Star,
  Tv,
  X,
} from "lucide-react";
import { useCutline } from "./CutlineProvider";
import { formatMoney, formatRuntime } from "@/lib/format";
import MediaRail from "./MediaRail";
import { EpisodeListSkeleton } from "./Skeletons";

const IMG_BASE = "https://image.tmdb.org/t/p";

function ScoreRing({ score }) {
  const pct = Math.max(0, Math.min(100, Math.round(score * 10)));
  const r = 22;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  const color = score >= 7.5 ? "#22c55e" : score >= 5.5 ? "#f5c451" : "#ff2474";

  return (
    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 54 54" aria-hidden="true">
        <circle cx="27" cy="27" r={r} fill="rgba(12,8,24,0.8)" stroke="rgba(255,255,255,0.12)" strokeWidth="4" />
        <circle
          cx="27"
          cy="27"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-xs font-mono font-black text-white">
        {score > 0 ? score.toFixed(1) : "—"}
      </span>
    </div>
  );
}

export default function TitleDetailClient({ data }) {
  const {
    dict,
    lang,
    isRtl,
    isInWatchlist,
    toggleWatchlist,
    addRecent,
    openTrailer,
    showToast,
  } = useCutline();

  const [activeTab, setActiveTab] = useState(
    data.media_type === "tv" && data.seasons?.length ? "episodes" : "overview"
  );
  const [selectedSeason, setSelectedSeason] = useState(() => {
    const firstRegular = data.seasons?.find((s) => s.season_number >= 1) || data.seasons?.[0];
    return firstRegular?.season_number ?? 1;
  });
  const mediaType = data.media_type === "tv" ? "tv" : "movie";
  const [seasonCache, setSeasonCache] = useState({});
  const seasonKey = `${data.id}-${selectedSeason}-${lang}`;
  const seasonData = seasonCache[seasonKey] || null;
  const seasonLoading = mediaType === "tv" && Boolean(data.seasons?.length) && !(seasonKey in seasonCache);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [expandedReviews, setExpandedReviews] = useState({});

  const saved = isInWatchlist(data.id, mediaType);
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  // Save to Recently Viewed on mount
  useEffect(() => {
    addRecent({
      id: data.id,
      media_type: mediaType,
      title: data.title,
      poster_path: data.poster_path,
      backdrop_path: data.backdrop_path,
      vote_average: data.vote_average,
      release_date: data.release_date,
      overview: data.overview,
    });
  }, [data.id, mediaType, data.title, data.poster_path, data.backdrop_path, data.vote_average, data.release_date, data.overview, addRecent]);

  // Fetch season episodes for TV shows (cached by season + lang)
  useEffect(() => {
    if (mediaType !== "tv" || !data.seasons?.length || seasonKey in seasonCache) return;
    let active = true;
    fetch(`/api/season?tvId=${data.id}&season=${selectedSeason}&lang=${lang}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setSeasonCache((prev) => ({ ...prev, [seasonKey]: d }));
      })
      .catch(() => {
        if (active) setSeasonCache((prev) => ({ ...prev, [seasonKey]: null }));
      });
    return () => {
      active = false;
    };
  }, [mediaType, data.id, data.seasons?.length, selectedSeason, lang, seasonKey, seasonCache]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast(dict.details.copied);
    } catch {}
  };

  const directors = (data.crew || []).filter((c) => c.job === "Director");
  const tabs = [
    { id: "overview", label: dict.details.tabs.overview },
    ...(mediaType === "tv" && data.seasons?.length
      ? [{ id: "episodes", label: `${dict.details.tabs.episodes} (${data.number_of_seasons})` }]
      : []),
    ...(data.cast?.length ? [{ id: "cast", label: `${dict.details.tabs.cast} (${data.cast.length})` }] : []),
    ...(data.videos?.length || data.backdrops?.length
      ? [{ id: "media", label: dict.details.tabs.media }]
      : []),
    ...(data.reviews?.length
      ? [{ id: "reviews", label: `${dict.details.tabs.reviews} (${data.reviews.length})` }]
      : []),
  ];

  const wp = data.watchProviders;
  const hasProviders = wp && (wp.flatrate?.length || wp.rent?.length || wp.buy?.length);

  return (
    <div className="pb-20">
      {/* Full-bleed Atmospheric Hero */}
      <section className="relative w-full min-h-[70vh] pt-24 pb-12 flex items-end overflow-hidden bg-[#07050e]">
        {data.backdrop_path && (
          <Image
            src={`${IMG_BASE}/original${data.backdrop_path}`}
            alt={data.title}
            fill
            priority
            sizes="100vw"
            className="object-cover object-top"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07050e] via-[#07050e]/70 to-[#07050e]/40" />
        <div
          className={`absolute inset-0 ${
            isRtl
              ? "bg-gradient-to-l from-[#07050e]/95 via-[#07050e]/55 to-transparent"
              : "bg-gradient-to-r from-[#07050e]/95 via-[#07050e]/55 to-transparent"
          }`}
        />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 space-y-6">
          {/* Back button */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] backdrop-blur-md border border-white/12 text-xs sm:text-sm font-semibold text-white transition-colors"
          >
            <BackIcon className="w-4 h-4" />
            <span>{dict.details.backToHome}</span>
          </Link>

          <div className="flex flex-col md:flex-row gap-8 items-start md:items-end">
            {/* Floating Poster */}
            <div className="hidden md:block relative w-[225px] lg:w-[250px] aspect-[2/3] rounded-2xl overflow-hidden bg-[#140e26] border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.8)] shrink-0">
              {data.poster_path ? (
                <Image
                  src={`${IMG_BASE}/w500${data.poster_path}`}
                  alt={data.title}
                  fill
                  priority
                  sizes="250px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-4 text-center text-sm text-[#8f86a8]">
                  {data.title}
                </div>
              )}
            </div>

            {/* Info Column */}
            <div className="flex-1 space-y-4 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#e80054] to-[#7c3aed] text-xs font-bold text-white inline-flex items-center gap-1.5">
                  {mediaType === "tv" ? <Tv className="w-3.5 h-3.5" /> : <Film className="w-3.5 h-3.5" />}
                  {mediaType === "tv" ? dict.card.tv : dict.card.movie}
                </span>
                {data.certification && (
                  <span className="px-2.5 py-0.5 rounded-md border border-white/30 text-xs font-mono font-bold text-white">
                    {data.certification}
                  </span>
                )}
                {data.status && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-semibold text-[#e4dff0]">
                    {data.status}
                  </span>
                )}
              </div>

              {data.logo_path ? (
                <div className="relative h-16 sm:h-24 w-[240px] sm:w-[400px]">
                  <Image
                    src={`${IMG_BASE}/w500${data.logo_path}`}
                    alt={data.title}
                    fill
                    priority
                    sizes="400px"
                    className={`object-contain drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)] ${
                      isRtl ? "object-right" : "object-left"
                    }`}
                  />
                </div>
              ) : (
                <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight drop-shadow">
                  {data.title}
                </h1>
              )}

              {data.tagline && (
                <p className="text-sm sm:text-base font-semibold text-[#ff6ea3] italic">
                  &ldquo;{data.tagline}&rdquo;
                </p>
              )}

              {/* Score + Meta Row */}
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold text-[#dfd8ef]">
                <div className="flex items-center gap-2.5">
                  <ScoreRing score={data.vote_average} />
                  <div className="leading-tight">
                    <div className="text-white font-bold">{dict.details.rating}</div>
                    <div className="text-[11px] font-mono text-[#a49cb9]">
                      {data.vote_count.toLocaleString()} {dict.details.votes}
                    </div>
                  </div>
                </div>

                {data.release_date && (
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Calendar className="w-4 h-4 text-[#a78bfa]" />
                    {data.release_date}
                  </span>
                )}
                {data.runtime > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#ff2474]" />
                    {formatRuntime(data.runtime, lang)}
                  </span>
                )}
                {mediaType === "tv" && data.number_of_seasons > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#a78bfa]" />
                    {data.number_of_seasons} {dict.details.seasons} · {data.number_of_episodes}{" "}
                    {dict.details.episodes}
                  </span>
                )}
              </div>

              {/* Genres */}
              {data.genres?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {data.genres.map((g) => (
                    <Link
                      key={g.id}
                      href={`/browse?type=${mediaType}&genre=${g.id}`}
                      className="px-3 py-1 rounded-full bg-white/[0.08] hover:bg-[#e80054]/25 border border-white/12 hover:border-[#ff2474]/50 text-xs font-semibold text-white transition-colors"
                    >
                      {g.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    openTrailer({
                      title: data.title,
                      youtubeKey: data.videos?.[0]?.key || null,
                      videos: data.videos || [],
                    })
                  }
                  className="h-12 px-7 rounded-full bg-gradient-to-r from-[#e80054] to-[#ff2474] hover:brightness-110 text-white text-sm sm:text-base font-bold inline-flex items-center gap-2.5 shadow-[0_10px_32px_rgba(232,0,84,0.48)] transition-all hover:scale-[1.03] cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>{dict.details.trailer}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWatchlist({ ...data, media_type: mediaType })}
                  className={`h-12 px-6 rounded-full border text-sm font-bold inline-flex items-center gap-2 backdrop-blur-md transition-all cursor-pointer ${
                    saved
                      ? "bg-[#7c3aed]/35 border-[#a78bfa] text-white"
                      : "bg-white/[0.1] hover:bg-white/[0.18] border-white/20 text-white"
                  }`}
                >
                  {saved ? <Check className="w-4 h-4 text-[#ff2474]" /> : <Plus className="w-4 h-4" />}
                  <span>{saved ? dict.details.inWatchlist : dict.details.addToList}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="h-12 w-12 rounded-full bg-white/[0.1] hover:bg-white/[0.2] border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all cursor-pointer"
                  title={dict.details.share}
                  aria-label={dict.details.share}
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Navigation */}
      <div className="sticky top-[70px] z-30 bg-[#07050e]/88 backdrop-blur-xl border-y border-white/[0.07]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex items-center gap-2 overflow-x-auto no-scrollbar py-3">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === t.id
                  ? "bg-gradient-to-r from-[#e80054] to-[#7c3aed] text-white shadow-md"
                  : "text-[#b6aec9] hover:text-white hover:bg-white/[0.07]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 space-y-12">
        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="space-y-3">
                <h2 className="text-2xl font-extrabold text-white">{dict.details.storyline}</h2>
                <p className="text-base text-[#cbc3de] leading-relaxed">
                  {data.overview || dict.card.noOverview}
                </p>
              </div>

              {/* Creators / Directors */}
              {(directors.length > 0 || data.created_by?.length > 0) && (
                <div className="flex flex-wrap gap-6 pt-4 border-t border-white/[0.08]">
                  {directors.length > 0 && (
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-[#958cb0] mb-1">
                        {dict.details.director}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {directors.map((d) => (
                          <Link
                            key={d.id}
                            href={`/person/${d.id}`}
                            className="text-sm font-bold text-white hover:text-[#ff4d8c] transition-colors"
                          >
                            {d.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  {data.created_by?.length > 0 && (
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-[#958cb0] mb-1">
                        {dict.details.creator}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {data.created_by.map((c) => (
                          <Link
                            key={c.id}
                            href={`/person/${c.id}`}
                            className="text-sm font-bold text-white hover:text-[#ff4d8c] transition-colors"
                          >
                            {c.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Watch Providers */}
              <div className="glass-panel rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-white">
                    {dict.details.watchProviders}
                  </h3>
                  {wp?.region && (
                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-mono text-[#d8d2e8]">
                      {wp.region}
                    </span>
                  )}
                </div>

                {hasProviders ? (
                  <div className="space-y-4">
                    {[
                      { key: "flatrate", label: dict.details.stream, list: wp.flatrate },
                      { key: "rent", label: dict.details.rent, list: wp.rent },
                      { key: "buy", label: dict.details.buy, list: wp.buy },
                    ]
                      .filter((grp) => grp.list?.length > 0)
                      .map((grp) => (
                        <div key={grp.key} className="space-y-2">
                          <div className="text-xs font-bold text-[#a49cb9]">{grp.label}</div>
                          <div className="flex flex-wrap gap-2.5">
                            {grp.list.map((prov) => (
                              <div
                                key={prov.provider_id}
                                className="flex items-center gap-2 pe-3 ps-1.5 py-1.5 rounded-xl bg-white/[0.06] border border-white/10"
                              >
                                {prov.logo_path && (
                                  <Image
                                    src={`${IMG_BASE}/w92${prov.logo_path}`}
                                    alt={prov.provider_name}
                                    width={28}
                                    height={28}
                                    className="rounded-lg"
                                  />
                                )}
                                <span className="text-xs font-semibold text-white">
                                  {prov.provider_name}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#958cb0]">{dict.details.noProviders}</p>
                )}
              </div>

              {/* Keywords */}
              {data.keywords?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#958cb0]">
                    {dict.details.keywords}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {data.keywords.map((kw) => (
                      <span
                        key={kw.id}
                        className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-[#cfc7e2]"
                      >
                        #{kw.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Metadata Sidebar Card */}
            <aside className="glass-panel rounded-3xl p-6 space-y-5 h-fit">
              <h3 className="text-base font-extrabold text-white border-b border-white/[0.08] pb-3">
                {dict.details.overview}
              </h3>

              <dl className="space-y-4 text-sm">
                {data.original_title && (
                  <div>
                    <dt className="text-xs text-[#8f86a8]">Original Title</dt>
                    <dd className="font-semibold text-white mt-0.5">{data.original_title}</dd>
                  </div>
                )}
                {data.original_language && (
                  <div className="flex items-center justify-between">
                    <dt className="text-[#8f86a8] inline-flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-[#a78bfa]" />
                      {dict.details.language}
                    </dt>
                    <dd className="font-mono font-bold uppercase text-white">
                      {data.original_language}
                    </dd>
                  </div>
                )}
                {data.production_countries?.length > 0 && (
                  <div>
                    <dt className="text-xs text-[#8f86a8]">{dict.details.country}</dt>
                    <dd className="font-semibold text-white mt-0.5">
                      {data.production_countries.map((c) => c.name).join(" · ")}
                    </dd>
                  </div>
                )}
                {data.budget > 0 && (
                  <div className="flex items-center justify-between">
                    <dt className="text-[#8f86a8] inline-flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-[#f5c451]" />
                      {dict.details.budget}
                    </dt>
                    <dd className="font-mono font-bold text-white">{formatMoney(data.budget)}</dd>
                  </div>
                )}
                {data.revenue > 0 && (
                  <div className="flex items-center justify-between">
                    <dt className="text-[#8f86a8] inline-flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-[#22c55e]" />
                      {dict.details.revenue}
                    </dt>
                    <dd className="font-mono font-bold text-white">{formatMoney(data.revenue)}</dd>
                  </div>
                )}
                {data.networks?.length > 0 && (
                  <div>
                    <dt className="text-xs text-[#8f86a8] mb-2">{dict.details.networks}</dt>
                    <dd className="flex flex-wrap gap-2">
                      {data.networks.map((n) => (
                        <span
                          key={n.id}
                          className="px-2.5 py-1 rounded-lg bg-white/10 text-xs font-semibold text-white"
                        >
                          {n.name}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
                {data.production_companies?.length > 0 && (
                  <div>
                    <dt className="text-xs text-[#8f86a8] mb-1.5">{dict.details.production}</dt>
                    <dd className="flex flex-wrap gap-1.5">
                      {data.production_companies.map((pc) => (
                        <span
                          key={pc.id}
                          className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.07] text-xs text-[#d6cee8]"
                        >
                          {pc.name}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </aside>
          </div>
        )}

        {/* EPISODES TAB (TV ONLY) */}
        {activeTab === "episodes" && mediaType === "tv" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-extrabold text-white">
                {dict.details.episodesExplorer}
              </h2>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 max-w-full">
                {data.seasons.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSeason(s.season_number)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer border ${
                      selectedSeason === s.season_number
                        ? "bg-gradient-to-r from-[#e80054] to-[#7c3aed] border-transparent text-white"
                        : "bg-white/[0.05] hover:bg-white/[0.12] border-white/10 text-[#d0c9e0]"
                    }`}
                  >
                    {s.name || `${dict.details.season} ${s.season_number}`}
                  </button>
                ))}
              </div>
            </div>

            {seasonLoading ? (
              <EpisodeListSkeleton count={6} />
            ) : seasonData?.episodes?.length ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {seasonData.episodes.map((ep) => (
                  <article
                    key={ep.id}
                    className="flex flex-col sm:flex-row gap-4 p-3.5 rounded-2xl bg-[#120d22]/85 hover:bg-[#19122e] border border-white/[0.07] hover:border-[#ff2474]/40 transition-all group"
                  >
                    <div className="relative w-full sm:w-44 aspect-video rounded-xl overflow-hidden bg-[#0b0618] shrink-0">
                      {ep.still_path ? (
                        <Image
                          src={`${IMG_BASE}/w500${ep.still_path}`}
                          alt={ep.name}
                          fill
                          sizes="(max-width: 640px) 100vw, 176px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#6f6789]">
                          <Tv className="w-7 h-7" />
                        </div>
                      )}
                      <span className="absolute top-2 start-2 px-2 py-0.5 rounded-md bg-black/75 text-[11px] font-mono font-bold text-white">
                        E{String(ep.episode_number).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                          {ep.name}
                        </h3>
                        {ep.vote_average > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-xs font-mono font-bold text-[#f5c451] shrink-0">
                            <Star className="w-3 h-3 fill-[#f5c451]" />
                            {ep.vote_average.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-[#978eb0] font-mono">
                        {ep.air_date && <span>{ep.air_date}</span>}
                        {ep.runtime > 0 && (
                          <span>
                            {ep.runtime} {dict.details.minutes}
                          </span>
                        )}
                      </div>
                      {ep.overview && (
                        <p className="text-xs sm:text-sm text-[#c2b9d6] line-clamp-2 leading-relaxed">
                          {ep.overview}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#958cb0]">{dict.card.noOverview}</p>
            )}
          </div>
        )}

        {/* CAST TAB */}
        {activeTab === "cast" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-extrabold text-white">{dict.details.cast}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {data.cast.map((person) => (
                <Link
                  key={`${person.id}-${person.character}`}
                  href={`/person/${person.id}`}
                  className="group rounded-2xl overflow-hidden bg-[#120d22] border border-white/[0.07] hover:border-[#ff2474]/50 transition-all hover:-translate-y-1"
                >
                  <div className="relative aspect-[3/4] w-full bg-[#19122e]">
                    {person.profile_path ? (
                      <Image
                        src={`${IMG_BASE}/w342${person.profile_path}`}
                        alt={person.name}
                        fill
                        sizes="(max-width: 640px) 46vw, 200px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl font-black text-[#6f6789]">
                        {person.name?.slice(0, 1)}
                      </div>
                    )}
                  </div>
                  <div className="p-3 space-y-0.5">
                    <div className="text-sm font-bold text-white group-hover:text-[#ff4d8c] truncate">
                      {person.name}
                    </div>
                    <div className="text-xs text-[#9c94b3] truncate">{person.character}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* MEDIA TAB */}
        {activeTab === "media" && (
          <div className="space-y-10">
            {data.videos?.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-2xl font-extrabold text-white">{dict.details.videos}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.videos.map((v) => (
                    <button
                      key={v.key}
                      type="button"
                      onClick={() =>
                        openTrailer({
                          title: v.name || data.title,
                          youtubeKey: v.key,
                          videos: data.videos,
                        })
                      }
                      className="group relative aspect-video rounded-2xl overflow-hidden bg-[#140e26] border border-white/10 hover:border-[#ff2474]/60 text-start cursor-pointer"
                    >
                      <Image
                        src={`https://img.youtube.com/vi/${v.key}/hqdefault.jpg`}
                        alt={v.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 400px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-between p-4">
                        <span className="self-start px-2.5 py-0.5 rounded-full bg-black/65 text-[11px] font-bold text-[#ff70a4]">
                          {v.type}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-full bg-[#e80054] text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-lg">
                            <Play className="w-4 h-4 fill-white ms-0.5" />
                          </span>
                          <span className="text-sm font-bold text-white line-clamp-2">
                            {v.name}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {data.backdrops?.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-2xl font-extrabold text-white">{dict.details.gallery}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {data.backdrops.map((img, i) => (
                    <button
                      key={`${img.file_path}-${i}`}
                      type="button"
                      onClick={() => setLightboxImg(`${IMG_BASE}/original${img.file_path}`)}
                      className="relative aspect-video rounded-2xl overflow-hidden bg-[#140e26] border border-white/[0.08] hover:border-[#ff2474]/60 cursor-zoom-in group"
                    >
                      <Image
                        src={`${IMG_BASE}/w780${img.file_path}`}
                        alt={`${data.title} backdrop ${i + 1}`}
                        fill
                        sizes="(max-width: 640px) 100vw, 320px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* REVIEWS TAB */}
        {activeTab === "reviews" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-white">{dict.details.reviews}</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {data.reviews.map((rev) => {
                const expanded = Boolean(expandedReviews[rev.id]);
                const long = (rev.content || "").length > 320;
                return (
                  <article key={rev.id} className="glass-panel rounded-3xl p-6 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-white">{rev.author}</div>
                        {rev.created_at && (
                          <div className="text-xs font-mono text-[#8f86a8]">
                            {rev.created_at.slice(0, 10)}
                          </div>
                        )}
                      </div>
                      {rev.author_details?.rating > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f5c451]/15 border border-[#f5c451]/30 text-xs font-mono font-bold text-[#f5c451]">
                          <Star className="w-3 h-3 fill-[#f5c451]" />
                          {rev.author_details.rating}/10
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-sm text-[#cec6e0] leading-relaxed whitespace-pre-line ${
                        !expanded && long ? "line-clamp-5" : ""
                      }`}
                    >
                      {rev.content}
                    </p>
                    {long && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedReviews((prev) => ({ ...prev, [rev.id]: !expanded }))
                        }
                        className="text-xs font-bold text-[#ff5c93] hover:text-white cursor-pointer"
                      >
                        {expanded ? dict.details.readLess : dict.details.readMore}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Collection / Franchise Section */}
      {data.collection?.parts?.length > 1 && (
        <div className="pt-14">
          <MediaRail
            title={`${dict.details.collection}: ${data.collection.name}`}
            items={data.collection.parts}
            showTypeBadge={false}
          />
        </div>
      )}

      {/* Recommendations & Similar Rails */}
      <div className="space-y-12 pt-14">
        {data.recommendations?.length > 0 && (
          <MediaRail title={dict.details.recommendations} items={data.recommendations} />
        )}
        {data.similar?.length > 0 && (
          <MediaRail title={dict.details.similar} items={data.similar} />
        )}
      </div>

      {/* Backdrop Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[150] bg-black/92 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute top-6 end-6 w-11 h-11 rounded-full bg-white/10 hover:bg-[#e80054] text-white flex items-center justify-center cursor-pointer"
            aria-label={dict.search.close}
          >
            <X className="w-5 h-5" />
          </button>
          <div className="relative w-full max-w-6xl aspect-video" onClick={(e) => e.stopPropagation()}>
            <Image
              src={lightboxImg}
              alt={data.title}
              fill
              sizes="100vw"
              className="object-contain rounded-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
