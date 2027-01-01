"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Film, Search, Star, TrendingUp, Tv, User, X } from "lucide-react";
import { useCutline } from "./CutlineProvider";
import { attachLightDismissFallback, closeDialogSmoothly } from "@/lib/dialog";

const IMG_W185 = "https://image.tmdb.org/t/p/w185";

export default function SearchModal() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentUrl = `${pathname}?${searchParams.toString()}`;
  const prevUrlRef = useRef(currentUrl);
  const { searchOpen, setSearchOpen, dict, lang, isRtl } = useCutline();
  const dialogRef = useRef(null);
  const inputRef = useRef(null);

  // لو الرابط اتغير (مثلاً دست على نتيجة أو رجعت لورا) نقفل بوباب البحث فوراً
  useEffect(() => {
    if (prevUrlRef.current !== currentUrl) {
      prevUrlRef.current = currentUrl;
      setSearchOpen(false);
    }
  }, [currentUrl, setSearchOpen]);

  const [query, setQuery] = useState("");
  const [searchState, setSearchState] = useState({ key: "", results: [] });
  const [trending, setTrending] = useState([]);

  const trimmedQuery = query.trim();
  const activeKey = trimmedQuery ? `${trimmedQuery}|${lang}` : "";
  const loading = Boolean(activeKey && searchState.key !== activeKey);
  const results = activeKey && searchState.key === activeKey ? searchState.results : [];

  // فتح وقفل نافذة البحث باستخدام عنصر dialog الأصلي في HTML
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (searchOpen) {
      if (!dialog.open) {
        dialog.showModal();
        setTimeout(() => inputRef.current?.focus(), 40);
      }
    } else if (dialog.open) {
      closeDialogSmoothly(dialog);
    }
  }, [searchOpen]);

  // عشان تقفل لما تدوس بره النافذة أو زرار Escape على كل المتصفحات
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (e) => {
      e.preventDefault();
      setSearchOpen(false);
    };
    const onClose = () => {
      dialog.returnValue = "";
      setSearchOpen(false);
    };
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("close", onClose);
    const detach = attachLightDismissFallback(dialog, () => setSearchOpen(false));
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("close", onClose);
      detach();
    };
  }, [setSearchOpen]);

  // بنجيب التريندات لما نفتح البحث عشان الشاشة متبقاش فاضية قبل ما تكتب
  useEffect(() => {
    if (!searchOpen) return;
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
  }, [searchOpen, lang]);

  // البحث المباشر مع تأخير بسيط (debounce) عشان منبعتش طلب على كل حرف
  useEffect(() => {
    if (!activeKey) return;

    const controller = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmedQuery)}&lang=${lang}&page=1`,
          { signal: controller.signal }
        );
        const data = await res.json();
        setSearchState({ key: activeKey, results: (data?.results || []).slice(0, 10) });
      } catch (err) {
        if (err.name !== "AbortError") setSearchState({ key: activeKey, results: [] });
      }
    }, 240);

    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [activeKey, trimmedQuery, lang]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label={dict.search.placeholder}
      className="cutline-dialog w-full max-w-[700px] mt-[8vh]"
    >
      <div className="rounded-3xl bg-[#100b20]/96 backdrop-blur-2xl border border-white/[0.12] shadow-[0_32px_90px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <form onSubmit={handleSubmit} className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.08]">
          <Search className="w-5 h-5 text-[#ff2474] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.search.placeholder}
            className="flex-1 bg-transparent text-base sm:text-lg text-white placeholder:text-[#7e7597] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="p-1.5 rounded-full text-[#a49cb9] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Clear"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="px-2.5 py-1 rounded-lg text-xs font-mono text-[#a49cb9] bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 transition-colors cursor-pointer"
          >
            ESC
          </button>
        </form>

        {/* Results Area */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-4">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3.5 p-2 rounded-2xl">
                  <div className="w-12 h-16 rounded-xl skeleton shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/3 rounded skeleton" />
                    <div className="h-3 w-1/3 rounded skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : query.trim() ? (
            results.length > 0 ? (
              <>
                <div className="space-y-1.5">
                  {results.map((item) => {
                    const isPerson = item.media_type === "person";
                    const href = isPerson
                      ? `/person/${item.id}`
                      : `/title/${item.media_type}/${item.id}`;
                    const thumb = isPerson ? item.profile_path : item.poster_path;
                    const year = item.release_date?.slice(0, 4);
                    return (
                      <Link
                        key={`${item.media_type}-${item.id}`}
                        href={href}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3.5 p-2.5 rounded-2xl hover:bg-white/[0.08] border border-transparent hover:border-white/[0.08] transition-all group"
                      >
                        <div className="relative w-12 h-[70px] rounded-xl overflow-hidden bg-[#19122e] shrink-0">
                          {thumb ? (
                            <Image
                              src={`${IMG_W185}${thumb}`}
                              alt={item.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#6e6587]">
                              {isPerson ? <User className="w-5 h-5" /> : item.media_type === "tv" ? <Tv className="w-5 h-5" /> : <Film className="w-5 h-5" />}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-white truncate group-hover:text-[#ff2474] transition-colors">
                            {item.title}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#a49cb9]">
                            <span className="px-2 py-0.5 rounded-full bg-white/[0.08] text-[#e6e1f2] font-medium">
                              {isPerson
                                ? dict.card.person
                                : item.media_type === "tv"
                                ? dict.card.tv
                                : dict.card.movie}
                            </span>
                            {year && <span className="font-mono">{year}</span>}
                            {!isPerson && item.vote_average > 0 && (
                              <span className="inline-flex items-center gap-1 text-[#f5c451] font-mono font-semibold">
                                <Star className="w-3 h-3 fill-[#f5c451]" />
                                {item.vote_average.toFixed(1)}
                              </span>
                            )}
                            {isPerson && item.known_for?.length > 0 && (
                              <span className="truncate">{item.known_for.join(" · ")}</span>
                            )}
                          </div>
                        </div>
                        <ArrowIcon className="w-4 h-4 text-[#6e6587] group-hover:text-white transition-transform group-hover:translate-x-0.5 shrink-0" />
                      </Link>
                    );
                  })}
                </div>
                <Link
                  href={`/search?q=${encodeURIComponent(query.trim())}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-gradient-to-r from-[#e80054] to-[#7c3aed] text-sm font-bold text-white hover:brightness-110 transition-all"
                >
                  <span>{dict.search.viewAllResults}</span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
              </>
            ) : (
              <div className="py-12 text-center space-y-2">
                <p className="text-base font-semibold text-white">
                  {dict.search.noResults} &ldquo;{query}&rdquo;
                </p>
                <p className="text-sm text-[#8f86a8]">{dict.search.tryAnother}</p>
              </div>
            )
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#a49cb9] px-1">
                <TrendingUp className="w-4 h-4 text-[#ff2474]" />
                <span>{dict.search.trendingSearches}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {trending.map((item) => (
                  <Link
                    key={`${item.media_type}-${item.id}`}
                    href={`/title/${item.media_type}/${item.id}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 p-2 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.05] hover:border-[#ff2474]/35 transition-all group"
                  >
                    <div className="relative w-11 h-16 rounded-xl overflow-hidden bg-[#19122e] shrink-0">
                      {item.poster_path && (
                        <Image
                          src={`${IMG_W185}${item.poster_path}`}
                          alt={item.title}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-white truncate group-hover:text-[#ff2474] transition-colors">
                        {item.title}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-[#9c94b3]">
                        <span>{item.media_type === "tv" ? dict.card.tv : dict.card.movie}</span>
                        {item.vote_average > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-[#f5c451] font-mono">
                            <Star className="w-3 h-3 fill-[#f5c451]" />
                            {item.vote_average.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
