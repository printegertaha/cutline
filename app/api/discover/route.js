import { discoverMedia } from "@/lib/tmdb";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "movie";
  const genre = searchParams.get("genre") || "";
  const year = searchParams.get("year") || "";
  const minRating = searchParams.get("minRating") || "";
  const origLang = searchParams.get("origLang") || "";
  const sortBy = searchParams.get("sortBy") || "popularity.desc";
  const page = Number(searchParams.get("page") || 1);
  const lang = searchParams.get("lang") === "en" ? "en" : "ar";

  try {
    const data = await discoverMedia({
      type,
      genre,
      year,
      minRating,
      origLang,
      sortBy,
      page,
      lang,
    });

    return Response.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
      },
    });
  } catch (err) {
    console.error("API /discover error:", err);
    return Response.json({ error: "Failed to fetch catalog" }, { status: 500 });
  }
}
