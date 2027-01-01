"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import { getDict, normalizeLang } from "@/lib/i18n";

const CutlineContext = createContext(null);

const WATCHLIST_KEY = "cutline_watchlist_v1";
const RECENT_KEY = "cutline_recent_v1";
const LANG_KEY = "cutline_lang_v1";

function safeReadStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function CutlineProvider({ children }) {
  const router = useRouter();
  const [lang, setLangState] = useState("ar");
  const [isPending, startTransition] = useTransition();
  const [watchlist, setWatchlist] = useState([]);
  const [recent, setRecent] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  // Global overlays
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickView, setQuickView] = useState(null); // { id, media_type }
  const [trailer, setTrailer] = useState(null); // { title, youtubeKey, videos? }
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message) => {
    setToast({ message, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // بنجيب قايمتي ولسة متصفحها مؤخراً واللغة من الكوكيز والـ localStorage بعد ما الصفحة تحمل
  useEffect(() => {
    const t = setTimeout(() => {
      const cookieMatch = document.cookie.match(/(?:^|; )cutline_lang=([^;]*)/);
      const savedLang = normalizeLang(
        cookieMatch?.[1] || localStorage.getItem(LANG_KEY) || "ar"
      );
      setLangState(savedLang);
      document.documentElement.lang = savedLang === "en" ? "en" : "ar";
      document.documentElement.dir = savedLang === "en" ? "ltr" : "rtl";

      setWatchlist(safeReadStorage(WATCHLIST_KEY, []));
      setRecent(safeReadStorage(RECENT_KEY, []));
      setHydrated(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // اختصار Ctrl+K أو Cmd+K لفتح البحث من أي مكان في الموقع
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // بنزامن اتجاه الصفحة ولغتها مع الـ state عشان مفيش حاجة تتغير قبل التانية
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = lang === "en" ? "en" : "ar";
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  }, [lang, hydrated]);

  const setLang = useCallback(
    (next) => {
      const normalized = normalizeLang(next);
      try {
        localStorage.setItem(LANG_KEY, normalized);
        document.cookie = `cutline_lang=${normalized}; path=/; max-age=31536000; SameSite=Lax`;
      } catch {}
      // بنحط تغيير اللغة مع router.refresh جوه transition عشان الاتجاه والنصوص وداتا السيرفر يتبدلوا مع بعض في لحظة واحدة
      startTransition(() => {
        setLangState(normalized);
        router.refresh();
      });
    },
    [router]
  );

  const toggleLang = useCallback(() => {
    setLang(lang === "ar" ? "en" : "ar");
  }, [lang, setLang]);

  const isInWatchlist = useCallback(
    (id, mediaType = "movie") =>
      watchlist.some((item) => item.id === Number(id) && item.media_type === mediaType),
    [watchlist]
  );

  const toggleWatchlist = useCallback(
    (item) => {
      if (!item?.id) return;
      const mType = item.media_type === "tv" ? "tv" : "movie";
      setWatchlist((prev) => {
        const exists = prev.some((x) => x.id === Number(item.id) && x.media_type === mType);
        const next = exists
          ? prev.filter((x) => !(x.id === Number(item.id) && x.media_type === mType))
          : [
              {
                id: Number(item.id),
                media_type: mType,
                title: item.title || item.name || "",
                poster_path: item.poster_path || null,
                backdrop_path: item.backdrop_path || null,
                vote_average: Number(item.vote_average || 0),
                release_date: item.release_date || item.first_air_date || "",
                overview: item.overview || "",
                addedAt: Date.now(),
              },
              ...prev,
            ];
        try {
          localStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
        } catch {}
        showToast(
          exists
            ? lang === "en"
              ? "Removed from My List"
              : "تمت الإزالة من قائمتك"
            : lang === "en"
            ? "Added to My List"
            : "تمت الإضافة لقائمتك"
        );
        return next;
      });
    },
    [lang, showToast]
  );

  const clearWatchlist = useCallback(() => {
    setWatchlist([]);
    try {
      localStorage.removeItem(WATCHLIST_KEY);
    } catch {}
  }, []);

  const addRecent = useCallback((item) => {
    if (!item?.id) return;
    const mType = item.media_type === "tv" ? "tv" : "movie";
    setRecent((prev) => {
      const filtered = prev.filter(
        (x) => !(x.id === Number(item.id) && x.media_type === mType)
      );
      const next = [
        {
          id: Number(item.id),
          media_type: mType,
          title: item.title || item.name || "",
          poster_path: item.poster_path || null,
          backdrop_path: item.backdrop_path || null,
          vote_average: Number(item.vote_average || 0),
          release_date: item.release_date || item.first_air_date || "",
          overview: item.overview || "",
          viewedAt: Date.now(),
        },
        ...filtered,
      ].slice(0, 18);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const clearRecent = useCallback(() => {
    setRecent([]);
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {}
  }, []);

  const openTrailer = useCallback(async ({ title, youtubeKey = null, id = null, media_type = "movie", videos = null }) => {
    if (youtubeKey) {
      setTrailer({ title, youtubeKey, videos: videos || [] });
      return;
    }
    if (id) {
      setTrailer({ title, youtubeKey: null, videos: [], loading: true });
      try {
        const res = await fetch(`/api/details?type=${media_type}&id=${id}&lang=${lang}`);
        const data = await res.json();
        const vids = data?.videos || [];
        const main = vids[0];
        setTrailer({
          title: data?.title || title,
          youtubeKey: main?.key || null,
          videos: vids,
          loading: false,
        });
      } catch {
        setTrailer({ title, youtubeKey: null, videos: [], loading: false });
      }
    }
  }, [lang]);

  const dict = useMemo(() => getDict(lang), [lang]);

  const value = useMemo(
    () => ({
      lang,
      dict,
      isRtl: lang !== "en",
      hydrated,
      langSwitching: isPending,
      setLang,
      toggleLang,
      watchlist,
      isInWatchlist,
      toggleWatchlist,
      clearWatchlist,
      recent,
      addRecent,
      clearRecent,
      searchOpen,
      setSearchOpen,
      quickView,
      setQuickView,
      trailer,
      setTrailer,
      openTrailer,
      showToast,
    }),
    [
      lang,
      dict,
      hydrated,
      isPending,
      setLang,
      toggleLang,
      watchlist,
      isInWatchlist,
      toggleWatchlist,
      clearWatchlist,
      recent,
      addRecent,
      clearRecent,
      searchOpen,
      quickView,
      trailer,
      openTrailer,
      showToast,
    ]
  );

  return (
    <CutlineContext.Provider value={value}>
      {children}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-6 start-1/2 -translate-x-1/2 z-[120] glass-panel px-5 py-2.5 rounded-full text-sm font-semibold text-white shadow-[0_12px_40px_rgba(232,0,84,0.35)] border border-[#ff2474]/40 flex items-center gap-2 animate-fade-up pointer-events-none rtl:translate-x-1/2"
        >
          <span className="w-2 h-2 rounded-full bg-[#ff2474] shadow-[0_0_10px_#ff2474]" />
          <span>{toast.message}</span>
        </div>
      )}
    </CutlineContext.Provider>
  );
}

export function useCutline() {
  const ctx = useContext(CutlineContext);
  if (!ctx) throw new Error("useCutline must be used inside CutlineProvider");
  return ctx;
}
