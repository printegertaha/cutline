import { getTrendingSearches } from "@/lib/tmdb";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") === "en" ? "en" : "ar";

  try {
    const data = await getTrendingSearches(lang);
    return Response.json(
      { results: data },
      {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=7200",
        },
      }
    );
  } catch (err) {
    console.error("API /trending-searches error:", err);
    return Response.json({ results: [] }, { status: 500 });
  }
}
