import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTitleDetails } from "@/lib/tmdb";
import { getServerLang } from "@/lib/getServerLang";
import TitleDetailClient from "@/components/TitleDetailClient";
import { DetailPageSkeleton } from "@/components/Skeletons";

async function TitleContent({ paramsPromise }) {
  const { type, id } = await paramsPromise;
  if ((type !== "movie" && type !== "tv") || !/^\d+$/.test(id)) {
    notFound();
  }
  const lang = await getServerLang();
  let data;
  try {
    data = await getTitleDetails(type, id, lang);
  } catch {
    notFound();
  }
  return <TitleDetailClient data={data} />;
}

export default function TitleDetailPage({ params }) {
  return (
    <Suspense fallback={<DetailPageSkeleton />}>
      <TitleContent paramsPromise={params} />
    </Suspense>
  );
}
