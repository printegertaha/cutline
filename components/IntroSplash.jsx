"use client";

import { useEffect, useState } from "react";
import { useCutline } from "./CutlineProvider";

export default function IntroSplash() {
  const { dict } = useCutline();
  const [phase, setPhase] = useState("playing"); // playing | exiting | done

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReduced) {
      const immediate = setTimeout(() => setPhase("done"), 0);
      return () => clearTimeout(immediate);
    }

    const exitTimer = setTimeout(() => {
      setPhase("exiting");
    }, 1850);

    const doneTimer = setTimeout(() => {
      setPhase("done");
    }, 2400);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  const handleSkip = () => {
    setPhase("exiting");
    setTimeout(() => setPhase("done"), 360);
  };

  if (phase === "done") return null;

  return (
    <div
      dir="ltr"
      role="presentation"
      aria-hidden={phase === "exiting"}
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#06030b] transition-all duration-500 ease-out select-none overflow-hidden ${
        phase === "exiting"
          ? "opacity-0 scale-[1.04] pointer-events-none"
          : "opacity-100 scale-100"
      }`}
    >
      {/* Ambient OSN+ Magenta & Violet Glow Burst */}
      <div
        className="absolute w-[620px] h-[620px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(232,0,84,0.38) 0%, rgba(124,58,237,0.22) 38%, transparent 70%)",
          animation: "cutline-glow-pulse 2s ease-out forwards",
        }}
      />

      {/* Subtle cinematic vignette & grid */}
      <div className="absolute inset-0 grain-overlay opacity-40 pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 25%, rgba(6,3,11,0.92) 85%)",
        }}
      />

      {/* Center Stage */}
      <div className="relative flex flex-col items-center justify-center px-6">
        {/* Top Wordmark half */}
        <div
          className="flex items-center gap-1 sm:gap-2 font-[var(--font-outfit)] font-black text-4xl sm:text-6xl md:text-7xl text-white"
          style={{
            animation: "cutline-word-top 1.15s cubic-bezier(0.22, 1, 0.36, 1) forwards",
          }}
        >
          <span>CUT</span>
          <span className="bg-gradient-to-r from-[#ff2474] via-[#e80054] to-[#9d4edd] bg-clip-text text-transparent drop-shadow-[0_0_28px_rgba(232,0,84,0.45)]">
            LINE
          </span>
        </div>

        {/* The Signature Laser Cutline Blade */}
        <div className="relative w-64 sm:w-[420px] h-[2px] my-3.5 overflow-visible">
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, #7c3aed 18%, #ff2474 50%, #ffffff 55%, #ff2474 60%, #7c3aed 82%, transparent 100%)",
              boxShadow: "0 0 22px rgba(255,36,116,0.95), 0 0 48px rgba(124,58,237,0.6)",
              animation: "cutline-blade 1.55s cubic-bezier(0.22, 1, 0.36, 1) forwards",
            }}
          />
        </div>

        {/* Tagline */}
        <p
          className="text-xs sm:text-sm tracking-[0.32em] uppercase text-[#c7bfd9] font-medium text-center"
          style={{
            animation: "cutline-tagline 1.3s ease-out forwards",
          }}
        >
          STREAM · DISCOVER · FILTER
        </p>

        {/* Micro progress bar */}
        <div className="mt-8 w-36 h-[2px] bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full origin-left bg-gradient-to-r from-[#ff2474] to-[#7c3aed]"
            style={{
              animation: "cutline-progress 1.8s cubic-bezier(0.22, 1, 0.36, 1) forwards",
            }}
          />
        </div>
      </div>

      {/* Skip button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-8 end-8 px-4 py-1.5 rounded-full text-xs font-medium text-[#b8b0cc] hover:text-white bg-white/5 hover:bg-white/12 border border-white/10 transition-colors cursor-pointer"
      >
        {dict.intro.skip} →
      </button>
    </div>
  );
}
