"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCutline } from "./CutlineProvider";

function getPageItems(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const items = [];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  items.push(1);

  if (start > 2) {
    items.push("ellipsis-start");
  }

  for (let p = start; p <= end; p++) {
    items.push(p);
  }

  if (end < total - 1) {
    items.push("ellipsis-end");
  }

  items.push(total);
  return items;
}

export default function PaginationBar({
  page = 1,
  totalPages = 1,
  onPageChange,
  disabled = false,
}) {
  const { isRtl, dict } = useCutline();

  if (!totalPages || totalPages <= 1) return null;

  const current = Math.max(1, Math.min(totalPages, Number(page) || 1));
  const items = getPageItems(current, totalPages);

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  const goTo = (p) => {
    if (disabled || p < 1 || p > totalPages || p === current) return;
    onPageChange(p);
  };

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center gap-3 pt-8"
    >
      <div className="glass-panel rounded-full p-1.5 sm:p-2 inline-flex items-center gap-1 sm:gap-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] max-w-full overflow-x-auto no-scrollbar">
        {/* Previous */}
        <button
          type="button"
          onClick={() => goTo(current - 1)}
          disabled={disabled || current <= 1}
          aria-label={isRtl ? "الصفحة السابقة" : "Previous page"}
          className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full text-xs sm:text-sm font-bold text-[#e6e1f2] hover:text-white hover:bg-white/[0.1] disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed inline-flex items-center gap-1 transition-all cursor-pointer shrink-0"
        >
          <PrevIcon className="w-4 h-4" />
          <span className="hidden sm:inline">
            {isRtl ? "السابقة" : "Prev"}
          </span>
        </button>

        {/* Page Numbers */}
        <div className="flex items-center gap-1">
          {items.map((item) => {
            if (typeof item === "string") {
              return (
                <span
                  key={item}
                  aria-hidden="true"
                  className="w-7 sm:w-8 h-9 sm:h-10 flex items-center justify-center text-xs sm:text-sm font-bold text-[#8f86a8] select-none"
                >
                  …
                </span>
              );
            }

            const isActive = item === current;
            return (
              <button
                key={item}
                type="button"
                onClick={() => goTo(item)}
                disabled={disabled}
                aria-current={isActive ? "page" : undefined}
                className={`min-w-[36px] sm:min-w-[40px] h-9 sm:h-10 px-2.5 rounded-full text-xs sm:text-sm font-mono font-bold transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-gradient-to-r from-[#e80054] to-[#7c3aed] text-white shadow-[0_6px_20px_rgba(232,0,84,0.45)]"
                    : "text-[#cfc7e2] hover:text-white hover:bg-white/[0.1]"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        {/* Next */}
        <button
          type="button"
          onClick={() => goTo(current + 1)}
          disabled={disabled || current >= totalPages}
          aria-label={isRtl ? "الصفحة التالية" : "Next page"}
          className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full text-xs sm:text-sm font-bold text-[#e6e1f2] hover:text-white hover:bg-white/[0.1] disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed inline-flex items-center gap-1 transition-all cursor-pointer shrink-0"
        >
          <span className="hidden sm:inline">
            {isRtl ? "التالية" : "Next"}
          </span>
          <NextIcon className="w-4 h-4" />
        </button>
      </div>

      <span className="text-xs font-mono text-[#8f86a8]">
        {dict.browse.pageOf} {current} {dict.browse.of} {totalPages}
      </span>
    </nav>
  );
}
