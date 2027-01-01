"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export default function CustomSelect({
  id,
  label,
  value,
  options = [],
  onChange,
  placeholder = "",
  mono = false,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const selected = options.find((o) => String(o.value) === String(value));

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const listboxId = `${id}-listbox`;

  return (
    <div ref={containerRef} className="relative space-y-2">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-bold uppercase tracking-wider text-[#9c93b5]"
        >
          {label}
        </label>
      )}

      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        className={`w-full h-11 px-4 rounded-2xl bg-[#150f29] border text-sm font-semibold text-white flex items-center justify-between gap-3 transition-all cursor-pointer focus:outline-none ${
          open
            ? "border-[#ff2474] shadow-[0_0_0_3px_rgba(255,36,116,0.18),0_10px_28px_rgba(0,0,0,0.45)]"
            : "border-white/10 hover:border-[#ff2474]/50 hover:bg-[#1a1333]"
        }`}
      >
        <span className={`truncate ${mono && value ? "font-mono" : ""}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[#a49cb9] transition-transform duration-200 ${
            open ? "rotate-180 text-[#ff2474]" : ""
          }`}
        />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute z-40 mt-2 w-full rounded-2xl bg-[#120c24]/98 backdrop-blur-2xl border border-white/12 shadow-[0_24px_60px_rgba(0,0,0,0.75),0_0_0_1px_rgba(124,58,237,0.18)] overflow-hidden p-1.5 animate-fade-up"
        >
          <div className="max-h-64 overflow-y-auto space-y-0.5 pe-0.5">
            {options.map((opt) => {
              const isSelected = String(opt.value) === String(value);
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between gap-2 text-start transition-all cursor-pointer ${
                    isSelected
                      ? "bg-gradient-to-r from-[#e80054]/28 to-[#7c3aed]/28 text-white border border-[#ff2474]/40"
                      : "text-[#d5cee6] hover:bg-white/[0.08] hover:text-white border border-transparent"
                  }`}
                >
                  <span className={`truncate ${mono && opt.value ? "font-mono" : ""}`}>
                    {opt.label}
                  </span>
                  {isSelected && (
                    <Check className="w-4 h-4 shrink-0 text-[#ff2474]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
