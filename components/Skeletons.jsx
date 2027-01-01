export function HeroSkeleton() {
  return (
    <div className="relative w-full h-[82vh] min-h-[560px] max-h-[820px] bg-[#0b0618] overflow-hidden">
      <div className="absolute inset-0 skeleton opacity-60" />
      <div className="relative h-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col justify-end pb-16 sm:pb-24">
        <div className="max-w-xl space-y-4">
          <div className="h-6 w-36 rounded-full skeleton" />
          <div className="h-14 sm:h-16 w-4/5 rounded-2xl skeleton" />
          <div className="flex gap-3">
            <div className="h-5 w-16 rounded-md skeleton" />
            <div className="h-5 w-16 rounded-md skeleton" />
            <div className="h-5 w-24 rounded-md skeleton" />
          </div>
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full rounded skeleton" />
            <div className="h-4 w-5/6 rounded skeleton" />
          </div>
          <div className="flex gap-3 pt-4">
            <div className="h-12 w-40 rounded-full skeleton" />
            <div className="h-12 w-36 rounded-full skeleton" />
            <div className="h-12 w-12 rounded-full skeleton" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PosterCardSkeleton() {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="aspect-[2/3] w-full rounded-2xl skeleton" />
      <div className="h-4 w-4/5 rounded skeleton" />
      <div className="h-3 w-1/2 rounded skeleton" />
    </div>
  );
}

export function RailSkeleton({ count = 7 }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-5 sm:px-8 lg:px-12">
        <div className="h-7 w-48 rounded-lg skeleton" />
        <div className="h-5 w-20 rounded-lg skeleton" />
      </div>
      <div className="flex gap-4 overflow-hidden px-5 sm:px-8 lg:px-12">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="w-[155px] sm:w-[185px] lg:w-[205px] shrink-0">
            <PosterCardSkeleton />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PosterGridSkeleton({ count = 12, compact = false }) {
  return (
    <div
      className={
        compact
          ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-3.5"
          : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5"
      }
    >
      {Array.from({ length: count }).map((_, i) => (
        <PosterCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="pb-20 space-y-12">
      <HeroSkeleton />
      <div className="space-y-12">
        <RailSkeleton />
        <RailSkeleton />
        <RailSkeleton />
      </div>
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <div className="pb-20">
      <div className="relative h-[68vh] min-h-[480px] w-full bg-[#0b0618]">
        <div className="absolute inset-0 skeleton opacity-40" />
        <div className="relative max-w-[1440px] mx-auto h-full px-5 sm:px-8 lg:px-12 flex items-end pb-12 gap-8">
          <div className="hidden md:block w-[220px] aspect-[2/3] rounded-2xl skeleton shrink-0" />
          <div className="flex-1 space-y-4 max-w-2xl">
            <div className="h-6 w-32 rounded-full skeleton" />
            <div className="h-12 w-3/4 rounded-xl skeleton" />
            <div className="h-5 w-1/2 rounded skeleton" />
            <div className="space-y-2 pt-2">
              <div className="h-4 w-full rounded skeleton" />
              <div className="h-4 w-5/6 rounded skeleton" />
            </div>
            <div className="flex gap-3 pt-4">
              <div className="h-12 w-40 rounded-full skeleton" />
              <div className="h-12 w-36 rounded-full skeleton" />
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-12 space-y-10">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl skeleton" />
          ))}
        </div>
        <RailSkeleton count={6} />
      </div>
    </div>
  );
}

export function EpisodeListSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-4 p-3 rounded-2xl bg-[#120d22]/80 border border-white/5">
          <div className="w-36 sm:w-44 aspect-video rounded-xl skeleton shrink-0" />
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 w-3/4 rounded skeleton" />
            <div className="h-3 w-1/3 rounded skeleton" />
            <div className="h-3 w-full rounded skeleton" />
            <div className="h-3 w-4/5 rounded skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}
