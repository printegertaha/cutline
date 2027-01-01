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
  if (item?.first_air_date || (item?.name && !item?.title)) return "tv";
  return fallback;
}
