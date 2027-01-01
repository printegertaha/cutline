"use client";

import HeroBillboard from "./HeroBillboard";
import MediaRail from "./MediaRail";
import Top10Rail from "./Top10Rail";
import SpotlightBanner from "./SpotlightBanner";
import { PersonalRails, QuickGenreStrip } from "./HomeExtras";
import { useCutline } from "./CutlineProvider";

export default function HomeShowcase({ data }) {
  const { dict } = useCutline();
  const genreMap = data?.genres?.map || {};
  const movieGenres = data?.genres?.movie || [];
  const rails = data?.rails || {};

  return (
    <div className="pb-16 space-y-11 sm:space-y-14">
      <HeroBillboard items={data?.hero || []} genreMap={genreMap} />

      <QuickGenreStrip genres={movieGenres} />

      {/* LocalStorage Personal Rails (no login required!) */}
      <PersonalRails genreMap={genreMap} />

      {/* Netflix-style Top 10 */}
      <Top10Rail items={data?.top10 || []} />

      <MediaRail
        title={dict.sections.trendingAll}
        items={rails.trendingAll}
        genreMap={genreMap}
        viewAllHref="/browse?type=all&sortBy=popularity.desc&section=trendingAll"
      />

      <MediaRail
        title={dict.sections.inCinemas}
        items={rails.nowPlaying}
        genreMap={genreMap}
        viewAllHref="/browse?type=movie&sortBy=primary_release_date.desc&section=inCinemas"
        showTypeBadge={false}
      />

      <MediaRail
        title={dict.sections.popularSeries}
        items={rails.popularTv}
        genreMap={genreMap}
        viewAllHref="/browse?type=tv&sortBy=popularity.desc&section=popularSeries"
        showTypeBadge={false}
      />

      {/* Arabic & Regional Spotlight */}
      <MediaRail
        title={dict.sections.arabicPicks}
        items={rails.arabicPicks}
        genreMap={genreMap}
        viewAllHref="/browse?type=all&origLang=ar&section=arabicPicks"
      />

      {/* OSN+ Editorial Spotlight Banner */}
      <SpotlightBanner item={data?.spotlight} genreMap={genreMap} />

      <MediaRail
        title={dict.sections.topRatedMovies}
        items={rails.topRatedMovies}
        genreMap={genreMap}
        viewAllHref="/browse?type=movie&sortBy=vote_average.desc&section=topRatedMovies"
        showTypeBadge={false}
      />

      <MediaRail
        title={dict.sections.actionSciFi}
        items={rails.actionSciFi}
        genreMap={genreMap}
        viewAllHref="/browse?type=movie&genre=28&section=actionSciFi"
        showTypeBadge={false}
      />

      <MediaRail
        title={dict.sections.topRatedTv}
        items={rails.topRatedTv}
        genreMap={genreMap}
        viewAllHref="/browse?type=tv&sortBy=vote_average.desc&section=topRatedTv"
        showTypeBadge={false}
      />

      <MediaRail
        title={dict.sections.crimeThriller}
        items={rails.crimeThriller}
        genreMap={genreMap}
        viewAllHref="/browse?type=movie&genre=80&section=crimeThriller"
        showTypeBadge={false}
      />

      <MediaRail
        title={dict.sections.koreanDrama}
        items={rails.koreanHits}
        genreMap={genreMap}
        viewAllHref="/browse?type=tv&origLang=ko&section=koreanDrama"
        showTypeBadge={false}
      />

      <MediaRail
        title={dict.sections.animation}
        items={rails.animation}
        genreMap={genreMap}
        viewAllHref="/browse?type=movie&genre=16&section=animation"
        showTypeBadge={false}
      />

      <MediaRail
        title={dict.sections.upcoming}
        items={rails.upcoming}
        genreMap={genreMap}
        viewAllHref="/browse?type=movie&sortBy=primary_release_date.desc&section=upcoming"
        showTypeBadge={false}
      />

      <MediaRail
        title={dict.sections.documentary}
        items={rails.documentaries}
        genreMap={genreMap}
        viewAllHref="/browse?type=movie&genre=99&section=documentary"
        showTypeBadge={false}
      />
    </div>
  );
}
