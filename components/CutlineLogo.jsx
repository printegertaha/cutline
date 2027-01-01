"use client";

export default function CutlineLogo({ className = "" }) {
  return (
    <span
      dir="ltr"
      className={`inline-flex items-center select-none ${className}`}
    >
      <span className="flex items-baseline gap-0.5 sm:gap-1 font-[var(--font-outfit)] tracking-[0.12em] sm:tracking-[0.14em] font-black text-[1.05rem] sm:text-[1.22rem] leading-none text-white">
        <span>CUT</span>
        <span className="bg-gradient-to-r from-[#ff2474] to-[#9d4edd] bg-clip-text text-transparent">
          LINE
        </span>
      </span>
    </span>
  );
}
