"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Film, Search, TrendingUp, Tv, User, X } from "lucide-react";
import { useCutline } from "./CutlineProvider";
import MovieCard from "./MovieCard";
import { PosterGridSkeleton } from "./Skeletons";

const IMG_W342 = "https://image.tmdb.org/t/p/w342";

export default function SearchPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict, lang } = useCutline();

  const initialQ = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const [prevParamQ, setPrevParamQ] = useState(initialQ);
  if (initialQ !== prevParamQ) {
    setPrevParamQ(initialQ);
    setQuery(initialQ);
  }
  const [tab, setTab] = useState(searchParams.get("type") || "all");
  const [searchData, setSearchData] = useState({
    key: "",
    results: [],
    page: 1,
    totalPages: 0,
  });
  const [trending, setTrending] = useState([]);
  const [loadingMore, setLoadingMore] = useState(false);

  const trimmedQuery = query.trim();
  const activeKey = trimmedQuery ? `${trimmedQuery}|${tab}|${lang}` : "";
  const loading = Boolean(activeKey && searchData.key !== activeKey);
  const results = activeKey && searchData.key === activeKey ? searchData.results : [];
  const page = activeKey && searchData.key === activeKey ? searchData.page : 1;
  const totalPages = activeKey && searchData.key === activeKey ? searchData.totalPages : 0;

  useEffect(() => {
    let active = true;
    fetch(`/api/trending-searches?lang=${lang}`)
      .then((r) => r.json())
      .then((d) => {
        if (active) setTrending(d?.results || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [lang]);

  useEffect(() => {
    if (!activeKey) return;

    const controller = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmedQuery)}&type=${tab}&lang=${lang}&page=1`,
          { signal: controller.signal }
        );
        const data = await res.json();
        setSearchData({
          key: activeKey,
          results: data?.results || [],
          page: 1,
          totalPages: data?.total_pages || 0,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          setSearchData({ key: activeKey, results: [], page: 1, totalPages: 0 });
        }
      }
    }, 260);

    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [activeKey, trimmedQuery, tab, lang]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.replace(trimmed ? `/search?q=${encodeURIComponent(trimmed)}&type=${tab}` : "/search", {
      scroll: false,
    });
  };

  const loadMore = async () => {
    if (loadingMore || page >= totalPages) return;
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(query.trim())}&type=${tab}&lang=${lang}&page=${nextPage}`
      );
      const data = await res.json();
      setSearchData((prev) => {
        if (prev.key !== activeKey) return prev;
        const seen = new Set(prev.results.map((x) => `${x.media_type}-${x.id}`));
        const extra = (data?.results || []).filter((x) => !seen.has(`${x.media_type}-${x.id}`));
        return { ...prev, results: [...prev.results, ...extra], page: nextPage };
      });
    } finally {
      setLoadingMore(false);
    }
  };

  const tabs = [
    { id: "all", label: dict.search.tabs.all },
    { id: "movie", label: dict.search.tabs.movie, icon: Film },
    { id: "tv", label: dict.search.tabs.tv, icon: Tv },
    { id: "person", label: dict.search.tabs.person, icon: User },
  ];

  return (
    <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20 space-y-8">
      <div className="max-w-3xl space-y-3">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white">
          {dict.search.pageTitle}
        </h1>
        <p className="text-sm sm:text-base text-[#a49cb9]">{dict.search.pageSubtitle}</p>
      </div>

      {/* Big Search Input */}
      <form onSubmit={handleSubmit} className="relative max-w-3xl">
        <Search className="w-5 h-5 text-[#ff2474] absolute top-1/2 -translate-y-1/2 start-5 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={dict.search.placeholder}
          className="w-full h-14 sm:h-16 ps-14 pe-14 rounded-full glass-panel focus:border-[#ff2474] text-base sm:text-lg text-white placeholder:text-[#7e7597] focus:outline-none shadow-[0_12px_36px_rgba(0,0,0,0.4)] transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center absolute top-1/2 -translate-y-1/2 end-3.5 cursor-pointer"
            aria-label="Clear"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`h-10 px-5 rounded-full text-sm font-bold inline-flex items-center gap-2 border transition-all cursor-pointer ${
                tab === t.id
                  ? "bg-gradient-to-r from-[#e80054] to-[#7c3aed] border-transparent text-white shadow-md"
                  : "bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.09] text-[#cbc3de]"
              }`}
            >
              {Icon && <Icon className="w-4 h-4" />}
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Results */}
      {loading ? (
        <PosterGridSkeleton count={12} />
      ) : !query.trim() ? (
        <div className="space-y-5 pt-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#c7bfd9]">
            <TrendingUp className="w-4 h-4 text-[#ff2474]" />
            <span>{dict.search.trendingSearches}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
            {trending.map((item) => (
              <MovieCard key={`${item.media_type}-${item.id}`} item={item} />
            ))}
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center space-y-2">
          <h2 className="text-xl font-bold text-white">
            {dict.search.noResults} &ldquo;{query}&rdquo;
          </h2>
          <p className="text-sm text-[#9c94b3]">{dict.search.tryAnother}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
            {results.map((item) =>
              item.media_type === "person" ? (
                <Link
                  key={`person-${item.id}`}
                  href={`/person/${item.id}`}
                  className="group flex flex-col gap-2.5"
                >
                  <div className="relative aspect-[2/3] w-full rounded-2xl overflow-hidden bg-[#140e26] border border-white/[0.08] group-hover:border-[#ff2474]/60 transition-all group-hover:-translate-y-1.5">
                    {item.profile_path ? (
                      <Image
                        src={`${IMG_W342}${item.profile_path}`}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 46vw, 210px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#6f6789]">
                        <User className="w-12 h-12" />
                      </div>
                    )}
                    <span className="absolute top-2.5 start-2.5 px-2 py-0.5 rounded-full bg-[#7c3aed]/80 text-[10px] font-bold text-white">
                      {dict.card.person}
                    </span>
                  </div>
                  <div className="px-0.5">
                    <div className="text-sm font-bold text-white group-hover:text-[#ff4d8c] truncate">
                      {item.title}
                    </div>
                    {item.known_for_department && (
                      <div className="text-xs text-[#8f86a8] truncate">
                        {item.known_for_department}
                      </div>
                    )}
                  </div>
                </Link>
              ) : (
                <MovieCard key={`${item.media_type}-${item.id}`} item={item} />
              )
            )}
          </div>

          {page < totalPages && (
            <div className="flex justify-center pt-6">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="h-12 px-10 rounded-full bg-gradient-to-r from-[#e80054] to-[#7c3aed] text-white text-sm font-bold cursor-pointer hover:brightness-110 transition-all"
              >
                {loadingMore ? dict.browse.loadingMore : dict.browse.loadMore}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
