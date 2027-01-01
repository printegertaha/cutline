import { cacheLife } from "next/cache";

const TMDB_BASE = "https://api.themoviedb.org/3";
export const TMDB_IMG = "https://image.tmdb.org/t/p";

export function imgUrl(path, size = "w500") {
  if (!path) return null;
  return `${TMDB_IMG}/${size}${path}`;
}

export function formatRuntime(minutes, lang = "ar") {
  if (!minutes || minutes <= 0) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (lang === "ar") {
    if (h && m) return `${h} س ${m} د`;
    if (h) return `${h} س`;
    return `${m} د`;
  }
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

export function formatMoney(amount) {
  if (!amount || amount <= 0) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getYear(item) {
  const raw = item?.release_date || item?.first_air_date || "";
  return raw ? raw.slice(0, 4) : "";
}

export function getTitle(item) {
  return item?.title || item?.name || item?.original_title || item?.original_name || "Untitled";
}

export function getMediaType(item, fallback = "movie") {
  if (item?.media_type === "movie" || item?.media_type === "tv" || item?.media_type === "person") {
    return item.media_type;
  }
  if (item?.first_air_date || item?.name && !item?.title) return "tv";
  return fallback;
}

function getAuthHeaders() {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  if (!token) return { accept: "application/json" };
  return {
    accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function rawTmdbFetch(endpoint, params = {}) {
  const url = new URL(`${TMDB_BASE}${endpoint}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      url.searchParams.set(k, String(v));
    }
  });
  if (!process.env.TMDB_READ_ACCESS_TOKEN && process.env.TMDB_API_KEY) {
    url.searchParams.set("api_key", process.env.TMDB_API_KEY);
  }

  const res = await fetch(url.toString(), {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`TMDB ${res.status} on ${endpoint}: ${errText.slice(0, 120)}`);
  }

  return res.json();
}

export async function tmdbFetchCached(endpoint, params = {}, life = "hours") {
  "use cache";
  cacheLife(life);
  return rawTmdbFetch(endpoint, params);
}

// بنرجّع أوبجكت خفيف ومرتب لكل فيلم أو مسلسل عشان الكروت والصفوف متبقاش تقيلة في التحميل
export function normalizeItem(item, forcedType = null) {
  if (!item) return null;
  const media_type = forcedType || getMediaType(item);
  return {
    id: item.id,
    media_type,
    title: getTitle(item),
    original_title: item.original_title || item.original_name || "",
    overview: (item.overview || "").slice(0, 260),
    poster_path: item.poster_path || null,
    backdrop_path: item.backdrop_path || null,
    profile_path: item.profile_path || null,
    vote_average: Number(item.vote_average || 0),
    vote_count: Number(item.vote_count || 0),
    popularity: Number(item.popularity || 0),
    release_date: item.release_date || item.first_air_date || "",
    genre_ids: item.genre_ids || (item.genres ? item.genres.map((g) => g.id) : []),
    original_language: item.original_language || "",
    adult: Boolean(item.adult),
    known_for_department: item.known_for_department || "",
    known_for: Array.isArray(item.known_for)
      ? item.known_for.slice(0, 3).map((k) => getTitle(k))
      : [],
  };
}

function mergeOverviewFallback(items, enItems) {
  if (!Array.isArray(items)) return [];
  const enMap = new Map((enItems || []).map((x) => [x.id, x]));
  return items.map((item) => {
    const en = enMap.get(item.id);
    if (!en) return item;
    return {
      ...item,
      overview: item.overview?.trim() ? item.overview : en.overview || "",
      backdrop_path: item.backdrop_path || en.backdrop_path || null,
      poster_path: item.poster_path || en.poster_path || null,
    };
  });
}

export async function getGenres(lang = "ar") {
  "use cache";
  cacheLife("days");
  const tmdbLang = lang === "en" ? "en-US" : "ar-EG";
  const [movieRes, tvRes] = await Promise.all([
    rawTmdbFetch("/genre/movie/list", { language: tmdbLang }),
    rawTmdbFetch("/genre/tv/list", { language: tmdbLang }),
  ]);

  const movie = movieRes?.genres || [];
  const tv = tvRes?.genres || [];
  const map = {};
  [...movie, ...tv].forEach((g) => {
    map[g.id] = g.name;
  });
  return { movie, tv, map };
}

export async function getHomeData(lang = "ar") {
  "use cache";
  cacheLife("hours");
  const tmdbLang = lang === "en" ? "en-US" : "ar-EG";
  const isAr = lang !== "en";

  const [
    trendingDay,
    trendingEn,
    top10Week,
    nowPlaying,
    popularTv,
    topRatedMovies,
    topRatedTv,
    upcoming,
    arabicMovies,
    arabicTv,
    actionSciFi,
    crimeThriller,
    animation,
    koreanHits,
    documentaries,
    genres,
  ] = await Promise.all([
    rawTmdbFetch("/trending/all/day", { language: tmdbLang, page: 1 }),
    isAr ? rawTmdbFetch("/trending/all/day", { language: "en-US", page: 1 }) : Promise.resolve(null),
    rawTmdbFetch("/trending/all/week", { language: tmdbLang, page: 1 }),
    rawTmdbFetch("/movie/now_playing", { language: tmdbLang, page: 1, region: "EG" }),
    rawTmdbFetch("/tv/popular", { language: tmdbLang, page: 1 }),
    rawTmdbFetch("/movie/top_rated", { language: tmdbLang, page: 1 }),
    rawTmdbFetch("/tv/top_rated", { language: tmdbLang, page: 1 }),
    rawTmdbFetch("/movie/upcoming", { language: tmdbLang, page: 1 }),
    rawTmdbFetch("/discover/movie", {
      language: tmdbLang,
      with_original_language: "ar",
      sort_by: "popularity.desc",
      "vote_count.gte": 10,
      page: 1,
    }),
    rawTmdbFetch("/discover/tv", {
      language: tmdbLang,
      with_original_language: "ar",
      sort_by: "popularity.desc",
      "vote_count.gte": 5,
      page: 1,
    }),
    rawTmdbFetch("/discover/movie", {
      language: tmdbLang,
      with_genres: "28|878",
      sort_by: "popularity.desc",
      "vote_count.gte": 150,
      page: 1,
    }),
    rawTmdbFetch("/discover/movie", {
      language: tmdbLang,
      with_genres: "80|53",
      sort_by: "popularity.desc",
      "vote_count.gte": 150,
      page: 1,
    }),
    rawTmdbFetch("/discover/movie", {
      language: tmdbLang,
      with_genres: "16",
      sort_by: "popularity.desc",
      "vote_count.gte": 100,
      page: 1,
    }),
    rawTmdbFetch("/discover/tv", {
      language: tmdbLang,
      with_original_language: "ko",
      sort_by: "popularity.desc",
      "vote_count.gte": 50,
      page: 1,
    }),
    rawTmdbFetch("/discover/movie", {
      language: tmdbLang,
      with_genres: "99",
      sort_by: "popularity.desc",
      "vote_count.gte": 40,
      page: 1,
    }),
    getGenres(lang),
  ]);

  const rawTrending = (trendingDay?.results || []).filter(
    (x) => (x.media_type === "movie" || x.media_type === "tv") && x.poster_path
  );
  const mergedTrending = isAr
    ? mergeOverviewFallback(rawTrending, trendingEn?.results)
    : rawTrending;

  // Build hero items (top 6 with crisp backdrops) and enrich with logo + trailer key
  const heroCandidates = mergedTrending.filter((x) => x.backdrop_path).slice(0, 6);
  const heroEnriched = await Promise.all(
    heroCandidates.map(async (item) => {
      const mType = item.media_type === "tv" ? "tv" : "movie";
      try {
        const extra = await rawTmdbFetch(`/${mType}/${item.id}`, {
          language: "en-US",
          append_to_response: "images,videos",
          include_image_language: isAr ? "ar,en,null" : "en,null",
        });
        const logos = extra?.images?.logos || [];
        const preferredLogo =
          (isAr ? logos.find((l) => l.iso_639_1 === "ar") : null) ||
          logos.find((l) => l.iso_639_1 === "en") ||
          logos[0];
        const videos = extra?.videos?.results || [];
        const trailer =
          videos.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official) ||
          videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
          videos.find((v) => v.site === "YouTube" && v.type === "Teaser");
        return {
          ...normalizeItem(item, mType),
          overview: item.overview || extra?.overview || "",
          tagline: extra?.tagline || "",
          logo_path: preferredLogo?.file_path || null,
          trailer_key: trailer?.key || null,
          runtime: extra?.runtime || extra?.episode_run_time?.[0] || null,
          number_of_seasons: extra?.number_of_seasons || null,
        };
      } catch {
        return {
          ...normalizeItem(item, mType),
          tagline: "",
          logo_path: null,
          trailer_key: null,
          runtime: null,
          number_of_seasons: null,
        };
      }
    })
  );

  // Merge Arabic movies & TV for a rich MENA spotlight row
  const arabicMixed = [
    ...(arabicMovies?.results || []).slice(0, 10).map((x) => normalizeItem(x, "movie")),
    ...(arabicTv?.results || []).slice(0, 10).map((x) => normalizeItem(x, "tv")),
  ]
    .filter((x) => x?.poster_path)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 16);

  const pickList = (res, forcedType = null) =>
    (res?.results || [])
      .filter((x) => x?.poster_path)
      .slice(0, 18)
      .map((x) => normalizeItem(x, forcedType));

  const top10 = (top10Week?.results || [])
    .filter((x) => (x.media_type === "movie" || x.media_type === "tv") && x.poster_path)
    .slice(0, 10)
    .map((x) => normalizeItem(x));

  const spotlight = heroEnriched[3] || heroEnriched[1] || heroEnriched[0] || null;

  return {
    lang,
    genres,
    hero: heroEnriched,
    spotlight,
    top10,
    rails: {
      trendingAll: mergedTrending.slice(0, 18).map((x) => normalizeItem(x)),
      nowPlaying: pickList(nowPlaying, "movie"),
      popularTv: pickList(popularTv, "tv"),
      topRatedMovies: pickList(topRatedMovies, "movie"),
      topRatedTv: pickList(topRatedTv, "tv"),
      upcoming: pickList(upcoming, "movie"),
      arabicPicks: arabicMixed,
      actionSciFi: pickList(actionSciFi, "movie"),
      crimeThriller: pickList(crimeThriller, "movie"),
      animation: pickList(animation, "movie"),
      koreanHits: pickList(koreanHits, "tv"),
      documentaries: pickList(documentaries, "movie"),
    },
  };
}

export async function getTitleDetails(type, id, lang = "ar") {
  "use cache";
  cacheLife("hours");
  const validType = type === "tv" ? "tv" : "movie";
  const tmdbLang = lang === "en" ? "en-US" : "ar-EG";
  const isAr = lang !== "en";

  const appendList =
    validType === "movie"
      ? "credits,videos,images,recommendations,similar,release_dates,watch/providers,keywords,reviews"
      : "credits,videos,images,recommendations,similar,content_ratings,watch/providers,keywords,reviews";

  const [primary, enFallback] = await Promise.all([
    rawTmdbFetch(`/${validType}/${id}`, {
      language: tmdbLang,
      append_to_response: appendList,
      include_image_language: isAr ? "ar,en,null" : "en,null",
      include_video_language: isAr ? "ar,en,null" : "en,null",
    }),
    isAr
      ? rawTmdbFetch(`/${validType}/${id}`, {
          language: "en-US",
          append_to_response: "videos,images,reviews",
          include_image_language: "en,null",
          include_video_language: "en,null",
        }).catch(() => null)
      : Promise.resolve(null),
  ]);

  // Certification
  let certification = "";
  if (validType === "movie") {
    const rel = primary?.release_dates?.results || [];
    const egOrUs =
      rel.find((r) => r.iso_3166_1 === "EG") ||
      rel.find((r) => r.iso_3166_1 === "US") ||
      rel[0];
    certification = egOrUs?.release_dates?.find((d) => d.certification)?.certification || "";
  } else {
    const ratings = primary?.content_ratings?.results || [];
    const egOrUs =
      ratings.find((r) => r.iso_3166_1 === "EG") ||
      ratings.find((r) => r.iso_3166_1 === "US") ||
      ratings[0];
    certification = egOrUs?.rating || "";
  }

  // Logos
  const logos = [...(primary?.images?.logos || []), ...(enFallback?.images?.logos || [])];
  const preferredLogo =
    (isAr ? logos.find((l) => l.iso_639_1 === "ar") : null) ||
    logos.find((l) => l.iso_639_1 === "en") ||
    logos[0];

  // Videos (deduplicated)
  const rawVideos = [
    ...(primary?.videos?.results || []),
    ...(enFallback?.videos?.results || []),
  ];
  const seenVid = new Set();
  const videos = rawVideos
    .filter((v) => {
      if (v.site !== "YouTube" || !v.key || seenVid.has(v.key)) return false;
      seenVid.add(v.key);
      return true;
    })
    .sort((a, b) => {
      const score = (v) =>
        (v.type === "Trailer" ? 4 : v.type === "Teaser" ? 2 : 0) + (v.official ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, 12);

  // Backdrops
  const backdrops = (primary?.images?.backdrops?.length
    ? primary.images.backdrops
    : enFallback?.images?.backdrops || []
  ).slice(0, 16);

  // Watch Providers (EG preferred, fallback to US)
  const wpAll = primary?.["watch/providers"]?.results || {};
  const wpRegion = wpAll.EG || wpAll.SA || wpAll.AE || wpAll.US || null;
  const wpRegionCode = wpAll.EG ? "EG" : wpAll.SA ? "SA" : wpAll.AE ? "AE" : wpAll.US ? "US" : null;

  // Collection parts if movie belongs to a collection
  let collection = null;
  if (validType === "movie" && primary?.belongs_to_collection?.id) {
    try {
      const col = await rawTmdbFetch(`/collection/${primary.belongs_to_collection.id}`, {
        language: tmdbLang,
      });
      collection = {
        id: col.id,
        name: col.name,
        overview: col.overview || "",
        backdrop_path: col.backdrop_path || null,
        poster_path: col.poster_path || null,
        parts: (col.parts || [])
          .sort((a, b) => (a.release_date || "9999").localeCompare(b.release_date || "9999"))
          .map((p) => normalizeItem(p, "movie")),
      };
    } catch {
      collection = null;
    }
  }

  // Reviews (prefer primary, fallback to en)
  const reviews = (primary?.reviews?.results?.length
    ? primary.reviews.results
    : enFallback?.reviews?.results || []
  ).slice(0, 8);

  // Keywords
  const keywords = (primary?.keywords?.keywords || primary?.keywords?.results || []).slice(0, 14);

  return {
    id: primary.id,
    media_type: validType,
    title: getTitle(primary),
    original_title: primary.original_title || primary.original_name || "",
    tagline: primary.tagline || enFallback?.tagline || "",
    overview: primary.overview || enFallback?.overview || "",
    poster_path: primary.poster_path || null,
    backdrop_path: primary.backdrop_path || enFallback?.backdrop_path || null,
    logo_path: preferredLogo?.file_path || null,
    vote_average: Number(primary.vote_average || 0),
    vote_count: Number(primary.vote_count || 0),
    release_date: primary.release_date || primary.first_air_date || "",
    last_air_date: primary.last_air_date || "",
    runtime: primary.runtime || primary.episode_run_time?.[0] || null,
    status: primary.status || "",
    original_language: primary.original_language || "",
    production_countries: primary.production_countries || [],
    production_companies: (primary.production_companies || []).slice(0, 6),
    networks: (primary.networks || []).slice(0, 6),
    genres: primary.genres || [],
    budget: primary.budget || 0,
    revenue: primary.revenue || 0,
    number_of_seasons: primary.number_of_seasons || 0,
    number_of_episodes: primary.number_of_episodes || 0,
    seasons: (primary.seasons || []).filter((s) => s.season_number >= 0),
    created_by: (primary.created_by || []).slice(0, 4),
    certification,
    homepage: primary.homepage || "",
    cast: (primary.credits?.cast || []).slice(0, 20),
    crew: (primary.credits?.crew || [])
      .filter((c) => ["Director", "Writer", "Screenplay", "Producer", "Director of Photography", "Original Music Composer"].includes(c.job))
      .slice(0, 12),
    videos,
    backdrops,
    watchProviders: wpRegion
      ? {
          region: wpRegionCode,
          link: wpRegion.link || null,
          flatrate: wpRegion.flatrate || [],
          rent: wpRegion.rent || [],
          buy: wpRegion.buy || [],
        }
      : null,
    collection,
    reviews,
    keywords,
    similar: (primary.similar?.results || []).filter((x) => x.poster_path).slice(0, 14).map((x) => normalizeItem(x, validType)),
    recommendations: (primary.recommendations?.results || []).filter((x) => x.poster_path).slice(0, 14).map((x) => normalizeItem(x, validType)),
  };
}

export async function getSeasonDetails(tvId, seasonNumber, lang = "ar") {
  "use cache";
  cacheLife("hours");
  const tmdbLang = lang === "en" ? "en-US" : "ar-EG";
  const isAr = lang !== "en";
  const [primary, enFallback] = await Promise.all([
    rawTmdbFetch(`/tv/${tvId}/season/${seasonNumber}`, { language: tmdbLang }),
    isAr
      ? rawTmdbFetch(`/tv/${tvId}/season/${seasonNumber}`, { language: "en-US" }).catch(() => null)
      : Promise.resolve(null),
  ]);

  const enMap = new Map((enFallback?.episodes || []).map((e) => [e.episode_number, e]));
  const episodes = (primary?.episodes || []).map((ep) => {
    const enEp = enMap.get(ep.episode_number);
    return {
      id: ep.id,
      episode_number: ep.episode_number,
      season_number: ep.season_number,
      name: ep.name || enEp?.name || `Episode ${ep.episode_number}`,
      overview: ep.overview || enEp?.overview || "",
      still_path: ep.still_path || enEp?.still_path || null,
      air_date: ep.air_date || "",
      runtime: ep.runtime || null,
      vote_average: Number(ep.vote_average || 0),
    };
  });

  return {
    id: primary.id,
    name: primary.name || enFallback?.name || "",
    overview: primary.overview || enFallback?.overview || "",
    season_number: primary.season_number,
    air_date: primary.air_date || "",
    poster_path: primary.poster_path || null,
    episodes,
  };
}

export async function getPersonDetails(id, lang = "ar") {
  "use cache";
  cacheLife("hours");
  const tmdbLang = lang === "en" ? "en-US" : "ar-EG";
  const isAr = lang !== "en";

  const [primary, enFallback] = await Promise.all([
    rawTmdbFetch(`/person/${id}`, {
      language: tmdbLang,
      append_to_response: "combined_credits,images,external_ids",
    }),
    isAr
      ? rawTmdbFetch(`/person/${id}`, { language: "en-US" }).catch(() => null)
      : Promise.resolve(null),
  ]);

  const castCredits = (primary?.combined_credits?.cast || [])
    .filter((c) => c.poster_path && (c.media_type === "movie" || c.media_type === "tv"))
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    .map((c) => ({ ...normalizeItem(c), character: c.character || "" }));

  const seenCast = new Set();
  const uniqueCast = castCredits.filter((c) => {
    const key = `${c.media_type}-${c.id}`;
    if (seenCast.has(key)) return false;
    seenCast.add(key);
    return true;
  });

  const crewCredits = (primary?.combined_credits?.crew || [])
    .filter((c) => c.poster_path && (c.media_type === "movie" || c.media_type === "tv"))
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    .map((c) => ({ ...normalizeItem(c), job: c.job || "" }));

  const seenCrew = new Set();
  const uniqueCrew = crewCredits.filter((c) => {
    const key = `${c.media_type}-${c.id}`;
    if (seenCrew.has(key)) return false;
    seenCrew.add(key);
    return true;
  });

  return {
    id: primary.id,
    name: primary.name || enFallback?.name || "",
    biography: primary.biography || enFallback?.biography || "",
    birthday: primary.birthday || null,
    deathday: primary.deathday || null,
    place_of_birth: primary.place_of_birth || "",
    known_for_department: primary.known_for_department || "",
    also_known_as: (primary.also_known_as || []).slice(0, 6),
    profile_path: primary.profile_path || null,
    external_ids: primary.external_ids || {},
    images: (primary.images?.profiles || []).slice(0, 12),
    knownFor: (uniqueCast.length ? uniqueCast : uniqueCrew).slice(0, 10),
    castCredits: uniqueCast.slice(0, 40),
    crewCredits: uniqueCrew.slice(0, 30),
  };
}

export async function discoverMedia({
  type = "movie",
  genre = "",
  year = "",
  minRating = "",
  origLang = "",
  sortBy = "popularity.desc",
  page = 1,
  lang = "ar",
} = {}) {
  "use cache";
  cacheLife("hours");
  const tmdbLang = lang === "en" ? "en-US" : "ar-EG";
  const safePage = Math.max(1, Math.min(500, Number(page) || 1));

  // Normalize TV sort keys because TMDB uses first_air_date for TV
  const resolveSort = (t, s) => {
    if (t === "tv" && s === "primary_release_date.desc") return "first_air_date.desc";
    if (t === "tv" && s === "revenue.desc") return "popularity.desc";
    return s || "popularity.desc";
  };

  const buildParams = (t) => {
    const p = {
      language: tmdbLang,
      sort_by: resolveSort(t, sortBy),
      page: safePage,
      include_adult: "false",
    };
    if (genre) p.with_genres = genre;
    if (year) {
      if (t === "tv") p.first_air_date_year = year;
      else p.primary_release_year = year;
    }
    if (minRating && Number(minRating) > 0) {
      p["vote_average.gte"] = minRating;
      p["vote_count.gte"] = 30;
    } else if (sortBy === "vote_average.desc") {
      p["vote_count.gte"] = 150;
    } else {
      p["vote_count.gte"] = 10;
    }
    if (origLang) p.with_original_language = origLang;
    return p;
  };

  if (type === "all") {
    const [mRes, tRes] = await Promise.all([
      rawTmdbFetch("/discover/movie", buildParams("movie")),
      rawTmdbFetch("/discover/tv", buildParams("tv")),
    ]);
    const combined = [
      ...(mRes?.results || []).map((x) => normalizeItem(x, "movie")),
      ...(tRes?.results || []).map((x) => normalizeItem(x, "tv")),
    ]
      .filter((x) => x?.poster_path)
      .sort((a, b) => {
        if (sortBy === "vote_average.desc") return b.vote_average - a.vote_average;
        if (sortBy === "vote_count.desc") return b.vote_count - a.vote_count;
        if (sortBy === "primary_release_date.desc") {
          return (b.release_date || "").localeCompare(a.release_date || "");
        }
        return b.popularity - a.popularity;
      });
    return {
      page: safePage,
      total_pages: Math.min(500, Math.max(mRes?.total_pages || 1, tRes?.total_pages || 1)),
      total_results: (mRes?.total_results || 0) + (tRes?.total_results || 0),
      results: combined,
    };
  }

  const validType = type === "tv" ? "tv" : "movie";
  const res = await rawTmdbFetch(`/discover/${validType}`, buildParams(validType));
  return {
    page: res.page || safePage,
    total_pages: Math.min(500, res.total_pages || 1),
    total_results: res.total_results || 0,
    results: (res.results || []).filter((x) => x?.poster_path).map((x) => normalizeItem(x, validType)),
  };
}

export async function searchMulti(query, page = 1, lang = "ar", type = "all") {
  "use cache";
  cacheLife("minutes");
  const q = (query || "").trim();
  if (!q) return { page: 1, total_pages: 0, total_results: 0, results: [] };
  const tmdbLang = lang === "en" ? "en-US" : "ar-EG";
  const safePage = Math.max(1, Math.min(100, Number(page) || 1));

  const endpoint =
    type === "movie"
      ? "/search/movie"
      : type === "tv"
      ? "/search/tv"
      : type === "person"
      ? "/search/person"
      : "/search/multi";

  const res = await rawTmdbFetch(endpoint, {
    query: q,
    language: tmdbLang,
    include_adult: "false",
    page: safePage,
  });

  const results = (res?.results || [])
    .map((x) => normalizeItem(x, type === "all" ? null : type))
    .filter((x) => {
      if (!x) return false;
      if (x.media_type === "person") return true;
      return Boolean(x.poster_path || x.backdrop_path);
    });

  return {
    page: res.page || safePage,
    total_pages: Math.min(100, res.total_pages || 0),
    total_results: res.total_results || 0,
    results,
  };
}

export async function getTrendingSearches(lang = "ar") {
  "use cache";
  cacheLife("hours");
  const tmdbLang = lang === "en" ? "en-US" : "ar-EG";
  const res = await rawTmdbFetch("/trending/all/day", { language: tmdbLang, page: 1 });
  return (res?.results || [])
    .filter((x) => (x.media_type === "movie" || x.media_type === "tv") && x.poster_path)
    .slice(0, 8)
    .map((x) => normalizeItem(x));
}
