import { Suspense } from "react";
import SearchPageClient from "@/components/SearchPageClient";
import { PosterGridSkeleton } from "@/components/Skeletons";

export const metadata = {
  title: "Search",
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20 space-y-8">
          <div className="h-12 w-64 rounded-xl skeleton" />
          <div className="h-16 max-w-3xl rounded-full skeleton" />
          <PosterGridSkeleton count={12} />
        </div>
      }
    >
      <SearchPageClient />
    </Suspense>
  );
}
