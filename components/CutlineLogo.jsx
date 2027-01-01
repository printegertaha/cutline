"use client";

export default function CutlineLogo({ className = "", compact = false }) {
  return (
    <span
      dir="ltr"
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
    >
      {/* Signature Cutline Emblem: Geometric aperture cut by a glowing magenta blade */}
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_0_12px_rgba(232,0,84,0.5)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cl-grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF2474" />
            <stop offset="55%" stopColor="#E80054" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="32" height="32" rx="9" fill="#120B24" stroke="url(#cl-grad)" strokeWidth="2" />
        {/* Stylized 'C' sliced diagonally by the cutline */}
        <path
          d="M23.5 11.5C21.9 10.2 19.9 9.5 17.7 9.5C12.8 9.5 9 13.3 9 18C9 22.7 12.8 26.5 17.7 26.5C19.9 26.5 21.9 25.8 23.5 24.5"
          stroke="#F7F5FC"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M5.5 23.5L30.5 12.5"
          stroke="url(#cl-grad)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>

      {!compact && (
        <span className="flex items-baseline gap-1 font-[var(--font-outfit)] tracking-[0.14em] font-black text-[1.22rem] leading-none text-white">
          <span>CUT</span>
          <span className="bg-gradient-to-r from-[#ff2474] to-[#9d4edd] bg-clip-text text-transparent">
            LINE
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#ff2474] shadow-[0_0_8px_#ff2474] mb-0.5" />
        </span>
      )}
    </span>
  );
}
