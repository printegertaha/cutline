import { searchMulti } from "@/lib/tmdb";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const page = Number(searchParams.get("page") || 1);
  const type = searchParams.get("type") || "all";
  const lang = searchParams.get("lang") === "en" ? "en" : "ar";

  try {
    const data = await searchMulti(q, page, lang, type);
    return Response.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
      },
    });
  } catch (err) {
    console.error("API /search error:", err);
    return Response.json({ error: "Failed to search" }, { status: 500 });
  }
}
