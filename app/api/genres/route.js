import { getGenres } from "@/lib/tmdb";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") === "en" ? "en" : "ar";

  try {
    const data = await getGenres(lang);
    return Response.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch (err) {
    console.error("API /genres error:", err);
    return Response.json({ error: "Failed to fetch genres" }, { status: 500 });
  }
}
