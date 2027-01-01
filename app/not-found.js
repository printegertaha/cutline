"use client";

import Link from "next/link";
import { Home } from "lucide-react";
import { useCutline } from "@/components/CutlineProvider";

export default function NotFound() {
  const { dict } = useCutline();

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-32 space-y-5">
      <div className="text-7xl sm:text-8xl font-black font-[var(--font-outfit)] bg-gradient-to-r from-[#ff2474] to-[#7c3aed] bg-clip-text text-transparent">
        404
      </div>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
        {dict.errors.notFoundTitle}
      </h1>
      <p className="text-sm sm:text-base text-[#a49cb9] max-w-md">
        {dict.errors.notFoundDesc}
      </p>
      <Link
        href="/"
        className="h-12 px-7 rounded-full bg-gradient-to-r from-[#e80054] to-[#7c3aed] text-white text-sm font-bold inline-flex items-center gap-2 hover:brightness-110 transition-all"
      >
        <Home className="w-4 h-4" />
        <span>{dict.details.backToHome}</span>
      </Link>
    </div>
  );
}
