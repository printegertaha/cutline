import { Suspense } from "react";
import BrowseClient from "@/components/BrowseClient";
import { PosterGridSkeleton } from "@/components/Skeletons";

export const metadata = {
  title: "Browse & Filter",
};

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20 space-y-8">
          <div className="h-10 w-64 rounded-xl skeleton" />
          <div className="h-48 w-full rounded-3xl skeleton" />
          <PosterGridSkeleton count={12} />
        </div>
      }
    >
      <BrowseClient />
    </Suspense>
  );
}
