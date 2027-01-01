import { Suspense } from "react";
import { getHomeData } from "@/lib/tmdb";
import { getServerLang } from "@/lib/getServerLang";
import HomeShowcase from "@/components/HomeShowcase";
import { HomePageSkeleton } from "@/components/Skeletons";

async function HomeContent() {
  const lang = await getServerLang();
  const data = await getHomeData(lang);
  return <HomeShowcase data={data} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomePageSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
