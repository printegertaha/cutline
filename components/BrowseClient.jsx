"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Grid2X2,
  LayoutGrid,
  RotateCcw,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import CustomSelect from "./CustomSelect";
import MovieCard from "./MovieCard";
import { PosterGridSkeleton } from "./Skeletons";
import { useCutline } from "./CutlineProvider";

const YEARS = Array.from({ length: 58 }, (_, i) => String(2027 - i));
const LANG_CODES = ["", "ar", "en", "ko", "ja", "fr", "es", "tr", "hi", "de", "it"];
const SORT_KEYS = [
  "popularity.desc",
  "vote_average.desc",
  "primary_release_date.desc",
  "vote_count.desc",
  "revenue.desc",
];

export default function BrowseClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict, lang } = useCutline();

  // URL query string is the single source of truth for filters
  const type = searchParams.get("type") || "movie";
  const genreParam = searchParams.get("genre") || "";
  const selectedGenres = useMemo(
    () => genreParam.split(",").filter(Boolean),
    [genreParam]
  );
  const year = searchParams.get("year") || "";
  const minRating = Number(searchParams.get("minRating") || 0);
  const origLang = searchParams.get("origLang") || "";
  const sortBy = searchParams.get("sortBy") || "popularity.desc";

  const [genresData, setGenresData] = useState({ movie: [], tv: [], map: {} });
  const [catalog, setCatalog] = useState({
    key: "",
    items: [],
    page: 1,
    totalPages: 1,
    totalResults: 0,
  });
  const [loadingMore, setLoadingMore] = useState(false);
  const [compact, setCompact] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filterPanelRef = useRef(null);
  const filterButtonRef = useRef(null);
  const isHoveringPanelRef = useRef(false);

  // Auto-close filter panel when clicking outside or scrolling down into results
  // Never close while hovering or actively selecting inside the panel.
  useEffect(() => {
    if (!filtersOpen) return;
    const openScrollY = window.scrollY;

    const onPointerDown = (e) => {
      if (
        filterPanelRef.current?.contains(e.target) ||
        filterButtonRef.current?.contains(e.target)
      ) {
        return;
      }
      setFiltersOpen(false);
    };

    const onKeyDown = (e) => {
      if (e.key === "Escape") setFiltersOpen(false);
    };

    const onScroll = () => {
      if (isHoveringPanelRef.current) return;
      if (filterPanelRef.current?.contains(document.activeElement)) return;
      if (window.scrollY - openScrollY > 180) {
        setFiltersOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, [filtersOpen]);

  const filterKey = `${type}|${genreParam}|${year}|${minRating}|${origLang}|${sortBy}|${lang}`;
  const loading = catalog.key !== filterKey;
  const items = catalog.key === filterKey ? catalog.items : [];
  const page = catalog.key === filterKey ? catalog.page : 1;
  const totalPages = catalog.key === filterKey ? catalog.totalPages : 1;
  const totalResults = catalog.key === filterKey ? catalog.totalResults : 0;

  // Fetch genres
  useEffect(() => {
    let active = true;
    fetch(`/api/genres?lang=${lang}`)
      .then((r) => r.json())
      .then((d) => {
        if (active && d?.map) setGenresData(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [lang]);

  // Keep URL in sync cleanly
  const pushUrl = useCallback(
    (next) => {
      const sp = new URLSearchParams();
      if (next.type && next.type !== "movie") sp.set("type", next.type);
      if (next.genre?.length) sp.set("genre", next.genre.join(","));
      if (next.year) sp.set("year", next.year);
      if (next.minRating > 0) sp.set("minRating", String(next.minRating));
      if (next.origLang) sp.set("origLang", next.origLang);
      if (next.sortBy && next.sortBy !== "popularity.desc") sp.set("sortBy", next.sortBy);
      const qs = sp.toString();
      router.replace(qs ? `/browse?${qs}` : "/browse", { scroll: false });
    },
    [router]
  );

  // Fetch catalog when filters change
  useEffect(() => {
    const controller = new AbortController();

    const qs = new URLSearchParams({
      type,
      genre: genreParam,
      year,
      minRating: minRating > 0 ? String(minRating) : "",
      origLang,
      sortBy,
      page: "1",
      lang,
    });

    fetch(`/api/discover?${qs.toString()}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((d) => {
        setCatalog({
          key: filterKey,
          items: d?.results || [],
          page: 1,
          totalPages: d?.total_pages || 1,
          totalResults: d?.total_results || 0,
        });
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setCatalog({
            key: filterKey,
            items: [],
            page: 1,
            totalPages: 1,
            totalResults: 0,
          });
        }
      });

    return () => controller.abort();
  }, [filterKey, type, genreParam, year, minRating, origLang, sortBy, lang]);

  const loadMore = async () => {
    if (loadingMore || page >= totalPages) return;
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const qs = new URLSearchParams({
        type,
        genre: genreParam,
        year,
        minRating: minRating > 0 ? String(minRating) : "",
        origLang,
        sortBy,
        page: String(nextPage),
        lang,
      });
      const res = await fetch(`/api/discover?${qs.toString()}`);
      const d = await res.json();
      setCatalog((prev) => {
        if (prev.key !== filterKey) return prev;
        const seen = new Set(prev.items.map((x) => `${x.media_type}-${x.id}`));
        const extra = (d?.results || []).filter(
          (x) => !seen.has(`${x.media_type}-${x.id}`)
        );
        return { ...prev, items: [...prev.items, ...extra], page: nextPage };
      });
    } finally {
      setLoadingMore(false);
    }
  };

  const availableGenres = useMemo(() => {
    if (type === "tv") return genresData.tv || [];
    if (type === "all") {
      const map = new Map();
      [...(genresData.movie || []), ...(genresData.tv || [])].forEach((g) => map.set(g.id, g));
      return Array.from(map.values());
    }
    return genresData.movie || [];
  }, [type, genresData]);

  const updateFilter = (patch) => {
    const next = {
      type: patch.type ?? type,
      genre: patch.genre ?? selectedGenres,
      year: patch.year ?? year,
      minRating: patch.minRating ?? minRating,
      origLang: patch.origLang ?? origLang,
      sortBy: patch.sortBy ?? sortBy,
    };
    pushUrl(next);
  };

  const toggleGenre = (gid) => {
    const idStr = String(gid);
    const next = selectedGenres.includes(idStr)
      ? selectedGenres.filter((x) => x !== idStr)
      : [...selectedGenres, idStr];
    updateFilter({ genre: next });
  };

  const resetAll = () => {
    updateFilter({
      type: "movie",
      genre: [],
      year: "",
      minRating: 0,
      origLang: "",
      sortBy: "popularity.desc",
    });
  };

  const activeFilterCount =
    selectedGenres.length +
    (year ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (origLang ? 1 : 0) +
    (sortBy !== "popularity.desc" ? 1 : 0);

  return (
    <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            {dict.browse.title}
          </h1>
          <p className="text-sm sm:text-base text-[#a49cb9] max-w-2xl">
            {dict.browse.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            ref={filterButtonRef}
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((v) => !v)}
            className={`h-10 px-4 rounded-full glass-panel text-sm font-bold text-white inline-flex items-center gap-2 cursor-pointer transition-colors ${
              filtersOpen ? "border-[#ff2474] bg-[#e80054]/15" : "hover:border-[#ff2474]/50"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 text-[#ff2474]" />
            <span>{dict.browse.filters}</span>
            {activeFilterCount > 0 && (
              <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#e80054] text-[11px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Grid Density Toggle */}
          <div className="flex items-center p-1 rounded-full bg-white/[0.06] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setCompact(false)}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                !compact ? "bg-[#e80054] text-white" : "text-[#a49cb9] hover:text-white"
              }`}
              title={dict.browse.viewGrid}
              aria-label={dict.browse.viewGrid}
            >
              <Grid2X2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCompact(true)}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                compact ? "bg-[#e80054] text-white" : "text-[#a49cb9] hover:text-white"
              }`}
              title={dict.browse.viewCompact}
              aria-label={dict.browse.viewCompact}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter Panel */}
      {filtersOpen && (
        <section
          ref={filterPanelRef}
          onPointerEnter={() => {
            isHoveringPanelRef.current = true;
          }}
          onPointerLeave={() => {
            isHoveringPanelRef.current = false;
          }}
          className="glass-panel rounded-3xl p-5 sm:p-6 space-y-6 animate-fade-up"
        >
          {/* Top Row: Type Toggle + Sort + Year + Language */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Media Type */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#9c93b5]">
                {dict.browse.type}
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-black/35 border border-white/[0.07]">
                {[
                  { key: "all", label: dict.browse.allTypes },
                  { key: "movie", label: dict.browse.movies },
                  { key: "tv", label: dict.browse.tv },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => updateFilter({ type: opt.key, genre: [] })}
                    className={`h-9 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      type === opt.key
                        ? "bg-gradient-to-r from-[#e80054] to-[#7c3aed] text-white shadow-md"
                        : "text-[#b6aec9] hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort By */}
            <CustomSelect
              id="sort-select"
              label={dict.browse.sortBy}
              value={sortBy}
              onChange={(val) => updateFilter({ sortBy: val })}
              options={SORT_KEYS.map((sk) => ({
                value: sk,
                label: dict.browse.sortOptions[sk],
              }))}
            />

            {/* Release Year */}
            <CustomSelect
              id="year-select"
              label={dict.browse.year}
              value={year}
              mono
              onChange={(val) => updateFilter({ year: val })}
              options={[
                { value: "", label: dict.browse.allYears },
                ...YEARS.map((y) => ({ value: y, label: y })),
              ]}
            />

            {/* Original Language */}
            <CustomSelect
              id="lang-select"
              label={dict.browse.language}
              value={origLang}
              onChange={(val) => updateFilter({ origLang: val })}
              options={LANG_CODES.map((code) => ({
                value: code,
                label: dict.browse.languages[code],
              }))}
            />
          </div>

          {/* Minimum Rating Slider */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2 border-t border-white/[0.06]">
            <div className="flex items-center justify-between sm:justify-start gap-3 shrink-0 min-w-[200px]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9c93b5]">
                {dict.browse.minRating}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f5c451]/15 border border-[#f5c451]/30 text-[#f5c451] text-xs font-mono font-bold">
                <Star className="w-3 h-3 fill-[#f5c451]" />
                {minRating > 0 ? `${minRating.toFixed(1)}+` : "0+"}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="9"
              step="0.5"
              value={minRating}
              onChange={(e) => updateFilter({ minRating: Number(e.target.value) })}
              className="cutline-range flex-1"
              aria-label={dict.browse.minRating}
            />
          </div>

          {/* Genres Multi-select Chips */}
          {availableGenres.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#9c93b5]">
                  {dict.browse.genres}
                </span>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff5c93] hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{dict.browse.clearAll}</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {availableGenres.map((g) => {
                  const selected = selectedGenres.includes(String(g.id));
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => toggleGenre(g.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                        selected
                          ? "bg-gradient-to-r from-[#e80054] to-[#7c3aed] border-transparent text-white shadow-[0_4px_16px_rgba(232,0,84,0.35)]"
                          : "bg-white/[0.04] hover:bg-white/[0.1] border-white/[0.09] text-[#d6cee8] hover:text-white"
                      }`}
                    >
                      {g.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Results Bar & Active Chips */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-[#b4acc7]">
          {!loading && (
            <span className="font-mono font-bold text-white">
              {totalResults.toLocaleString()} {dict.browse.results}
            </span>
          )}
          {selectedGenres.map((gid) => (
            <button
              key={gid}
              type="button"
              onClick={() => toggleGenre(gid)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#e80054]/18 border border-[#ff2474]/40 text-xs font-semibold text-white cursor-pointer"
            >
              <span>{genresData.map?.[gid] || gid}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          {year && (
            <button
              type="button"
              onClick={() => updateFilter({ year: "" })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-xs font-mono font-semibold text-white cursor-pointer"
            >
              <span>{year}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {origLang && (
            <button
              type="button"
              onClick={() => updateFilter({ origLang: "" })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-xs font-semibold text-white cursor-pointer"
            >
              <span>{dict.browse.languages[origLang]}</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {!loading && totalPages > 1 && (
          <span className="text-xs font-mono text-[#8f86a8]">
            {dict.browse.pageOf} {page} {dict.browse.of} {totalPages}
          </span>
        )}
      </div>

      {/* Results Grid */}
      {loading ? (
        <PosterGridSkeleton count={compact ? 14 : 12} compact={compact} />
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 sm:p-16 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#e80054]/15 border border-[#ff2474]/30 flex items-center justify-center text-[#ff2474]">
            <SlidersHorizontal className="w-7 h-7" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            {dict.browse.emptyTitle}
          </h2>
          <p className="text-sm text-[#a49cb9] max-w-md mx-auto">
            {dict.browse.emptyDesc}
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="h-11 px-6 rounded-full bg-gradient-to-r from-[#e80054] to-[#7c3aed] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{dict.browse.clearAll}</span>
          </button>
        </div>
      ) : (
        <>
          <div
            className={
              compact
                ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-3.5 sm:gap-4"
                : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5"
            }
          >
            {items.map((item) => (
              <MovieCard
                key={`${item.media_type}-${item.id}`}
                item={item}
                genreMap={genresData.map}
                compact={compact}
                showTypeBadge={type === "all"}
              />
            ))}
          </div>

          {page < totalPages && (
            <div className="flex justify-center pt-6">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="h-12 px-10 rounded-full bg-gradient-to-r from-[#e80054] to-[#7c3aed] hover:brightness-110 disabled:opacity-60 text-white text-sm sm:text-base font-bold shadow-[0_10px_32px_rgba(232,0,84,0.35)] transition-all hover:scale-[1.03] cursor-pointer inline-flex items-center gap-2"
              >
                {loadingMore && (
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                )}
                <span>{loadingMore ? dict.browse.loadingMore : dict.browse.loadMore}</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
