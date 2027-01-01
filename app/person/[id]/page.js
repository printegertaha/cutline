import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPersonDetails } from "@/lib/tmdb";
import { getServerLang } from "@/lib/getServerLang";
import PersonClient from "@/components/PersonClient";
import { PosterGridSkeleton } from "@/components/Skeletons";

async function PersonContent({ paramsPromise }) {
  const { id } = await paramsPromise;
  if (!/^\d+$/.test(id)) notFound();
  const lang = await getServerLang();
  let person;
  try {
    person = await getPersonDetails(id, lang);
  } catch {
    notFound();
  }
  return <PersonClient person={person} />;
}

export default function PersonPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-[290px_1fr] gap-8">
            <div className="aspect-[3/4] rounded-3xl skeleton" />
            <div className="space-y-4">
              <div className="h-12 w-2/3 rounded-xl skeleton" />
              <div className="h-4 w-full rounded skeleton" />
              <div className="h-4 w-5/6 rounded skeleton" />
              <div className="h-4 w-4/5 rounded skeleton" />
            </div>
          </div>
          <PosterGridSkeleton count={6} />
        </div>
      }
    >
      <PersonContent paramsPromise={params} />
    </Suspense>
  );
}
