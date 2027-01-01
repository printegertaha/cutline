import { getSeasonDetails } from "@/lib/tmdb";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const tvId = searchParams.get("tvId");
  const season = searchParams.get("season");
  const lang = searchParams.get("lang") === "en" ? "en" : "ar";

  if (!tvId || !/^\d+$/.test(tvId) || season === null || !/^\d+$/.test(season)) {
    return Response.json({ error: "Invalid season parameters" }, { status: 400 });
  }

  try {
    const data = await getSeasonDetails(tvId, Number(season), lang);
    return Response.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=10800",
      },
    });
  } catch (err) {
    console.error("API /season error:", err);
    return Response.json({ error: "Failed to fetch season details" }, { status: 500 });
  }
}
