"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Calendar, ExternalLink, MapPin, User } from "lucide-react";
import { useCutline } from "./CutlineProvider";
import MovieCard from "./MovieCard";
import MediaRail from "./MediaRail";

const IMG_BASE = "https://image.tmdb.org/t/p";

export default function PersonClient({ person }) {
  const { dict, isRtl } = useCutline();
  const [filter, setFilter] = useState("all"); // all | acting | crew | movie | tv
  const [bioExpanded, setBioExpanded] = useState(false);
  const [age, setAge] = useState(null);

  useEffect(() => {
    if (!person.birthday) return;
    const t = setTimeout(() => {
      const birth = new Date(person.birthday);
      const end = person.deathday ? new Date(person.deathday) : new Date();
      let years = end.getFullYear() - birth.getFullYear();
      const m = end.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && end.getDate() < birth.getDate())) years--;
      if (years > 0) setAge(years);
    }, 0);
    return () => clearTimeout(t);
  }, [person.birthday, person.deathday]);

  const credits = useMemo(() => {
    if (filter === "acting") return person.castCredits || [];
    if (filter === "crew") return person.crewCredits || [];
    const combined = [...(person.castCredits || []), ...(person.crewCredits || [])];
    const seen = new Set();
    const unique = combined.filter((c) => {
      const k = `${c.media_type}-${c.id}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    if (filter === "movie") return unique.filter((c) => c.media_type === "movie");
    if (filter === "tv") return unique.filter((c) => c.media_type === "tv");
    return unique;
  }, [filter, person.castCredits, person.crewCredits]);

  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const longBio = (person.biography || "").length > 480;

  return (
    <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20 space-y-14">
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/12 text-xs sm:text-sm font-semibold text-white transition-colors"
      >
        <BackIcon className="w-4 h-4" />
        <span>{dict.details.backToHome}</span>
      </Link>

      {/* Profile Header */}
      <div className="grid grid-cols-1 md:grid-cols-[290px_1fr] gap-8 lg:gap-12 items-start">
        <div className="space-y-5">
          <div className="relative aspect-[3/4] w-full max-w-[300px] mx-auto md:mx-0 rounded-3xl overflow-hidden bg-[#140e26] border border-white/12 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            {person.profile_path ? (
              <Image
                src={`${IMG_BASE}/w500${person.profile_path}`}
                alt={person.name}
                fill
                priority
                sizes="300px"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#6f6789]">
                <User className="w-16 h-16" />
              </div>
            )}
          </div>

          <div className="glass-panel rounded-3xl p-5 space-y-3.5 text-sm">
            {person.known_for_department && (
              <div>
                <div className="text-xs text-[#8f86a8]">{dict.person.department}</div>
                <div className="font-bold text-white mt-0.5">{person.known_for_department}</div>
              </div>
            )}
            {person.birthday && (
              <div className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-[#ff2474] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-[#8f86a8]">{dict.person.birthday}</div>
                  <div className="font-mono font-semibold text-white">
                    {person.birthday} {age !== null && `(${age} ${dict.person.age})`}
                  </div>
                </div>
              </div>
            )}
            {person.place_of_birth && (
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#a78bfa] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-[#8f86a8]">{dict.person.placeOfBirth}</div>
                  <div className="font-semibold text-white">{person.place_of_birth}</div>
                </div>
              </div>
            )}
            {person.external_ids?.imdb_id && (
              <a
                href={`https://www.imdb.com/name/${person.external_ids.imdb_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f5c451]/15 hover:bg-[#f5c451]/25 border border-[#f5c451]/35 text-xs font-bold text-[#f5c451] transition-colors"
              >
                <span>IMDb</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Bio & Info */}
        <div className="space-y-6">
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            {person.name}
          </h1>

          <div className="space-y-3">
            <h2 className="text-xl font-extrabold text-white">{dict.person.biography}</h2>
            <p
              className={`text-sm sm:text-base text-[#cbc3de] leading-relaxed whitespace-pre-line ${
                !bioExpanded && longBio ? "line-clamp-7" : ""
              }`}
            >
              {person.biography || dict.person.noBio}
            </p>
            {longBio && (
              <button
                type="button"
                onClick={() => setBioExpanded((v) => !v)}
                className="text-sm font-bold text-[#ff5c93] hover:text-white cursor-pointer"
              >
                {bioExpanded ? dict.details.readLess : dict.details.readMore}
              </button>
            )}
          </div>

          {person.also_known_as?.length > 0 && (
            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#958cb0]">
                {dict.person.alsoKnownAs}
              </h3>
              <div className="flex flex-wrap gap-2">
                {person.also_known_as.map((alias) => (
                  <span
                    key={alias}
                    className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-xs font-medium text-[#d6cee8]"
                  >
                    {alias}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Known For Rail */}
      {person.knownFor?.length > 0 && (
        <div className="-mx-5 sm:-mx-8 lg:-mx-12">
          <MediaRail title={dict.person.knownFor} items={person.knownFor} />
        </div>
      )}

      {/* Full Filterable Filmography */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-2xl font-extrabold text-white">{dict.person.filmography}</h2>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: dict.person.all },
              { id: "acting", label: dict.person.acting },
              { id: "crew", label: dict.person.crew },
              { id: "movie", label: dict.person.movies },
              { id: "tv", label: dict.person.tv },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                  filter === tab.id
                    ? "bg-gradient-to-r from-[#e80054] to-[#7c3aed] border-transparent text-white"
                    : "bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.08] text-[#c7bfd9]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
          {credits.map((item) => (
            <MovieCard key={`${item.media_type}-${item.id}`} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
