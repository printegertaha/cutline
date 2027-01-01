import { getTitleDetails } from "@/lib/tmdb";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") === "tv" ? "tv" : "movie";
  const id = searchParams.get("id");
  const lang = searchParams.get("lang") === "en" ? "en" : "ar";

  if (!id || !/^\d+$/.test(id)) {
    return Response.json({ error: "Invalid title ID" }, { status: 400 });
  }

  try {
    const data = await getTitleDetails(type, id, lang);
    return Response.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=7200",
      },
    });
  } catch (err) {
    console.error("API /details error:", err);
    return Response.json({ error: "Failed to fetch title details" }, { status: 500 });
  }
}
