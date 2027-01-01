"use client";

import { RotateCcw } from "lucide-react";
import { useCutline } from "@/components/CutlineProvider";

export default function ErrorPage({ reset }) {
  const { dict } = useCutline();

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-32 space-y-5">
      <div className="w-16 h-16 rounded-full bg-[#e80054]/20 border border-[#ff2474]/40 flex items-center justify-center text-[#ff2474] text-2xl font-black">
        !
      </div>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
        {dict.errors.generic}
      </h1>
      <button
        type="button"
        onClick={() => reset?.()}
        className="h-12 px-7 rounded-full bg-gradient-to-r from-[#e80054] to-[#7c3aed] text-white text-sm font-bold inline-flex items-center gap-2 hover:brightness-110 transition-all cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" />
        <span>{dict.errors.retry}</span>
      </button>
    </div>
  );
}
