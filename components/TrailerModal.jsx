"use client";

import { useEffect, useRef, useState } from "react";
import { Film, X } from "lucide-react";
import { useCutline } from "./CutlineProvider";
import { attachLightDismissFallback, closeDialogSmoothly } from "@/lib/dialog";

export default function TrailerModal() {
  const { trailer, setTrailer, dict } = useCutline();
  const dialogRef = useRef(null);
  const [selectedKey, setSelectedKey] = useState(null);

  const activeKey =
    selectedKey && trailer?.videos?.some((v) => v.key === selectedKey)
      ? selectedKey
      : trailer?.youtubeKey || trailer?.videos?.[0]?.key || null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (trailer) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      closeDialogSmoothly(dialog);
    }
  }, [trailer]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (e) => {
      e.preventDefault();
      setTrailer(null);
    };
    const onClose = () => {
      dialog.returnValue = "";
      setTrailer(null);
    };
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("close", onClose);
    const detach = attachLightDismissFallback(dialog, () => setTrailer(null));
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("close", onClose);
      detach();
    };
  }, [setTrailer]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label={trailer?.title || dict.details.trailer}
      className="cutline-dialog w-full max-w-[960px]"
    >
      {trailer && (
        <div className="rounded-3xl bg-[#0c0818] border border-white/[0.12] shadow-[0_32px_100px_rgba(0,0,0,0.9)] overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/[0.08]">
            <div className="flex items-center gap-2.5 min-w-0">
              <Film className="w-4 h-4 text-[#ff2474] shrink-0" />
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                {trailer.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setTrailer(null)}
              className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-[#e80054] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label={dict.search.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="relative aspect-video w-full bg-black">
            {trailer.loading ? (
              <div className="absolute inset-0 skeleton flex items-center justify-center">
                <div className="w-12 h-12 rounded-full border-2 border-[#ff2474] border-t-transparent animate-spin" />
              </div>
            ) : activeKey ? (
              <iframe
                key={activeKey}
                src={`https://www.youtube-nocookie.com/embed/${activeKey}?autoplay=1&rel=0&modestbranding=1`}
                title={trailer.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-[#9c94b3] gap-3 p-6 text-center">
                <Film className="w-10 h-10 opacity-40" />
                <p className="text-sm font-medium">{dict.details.noTrailer}</p>
              </div>
            )}
          </div>

          {trailer.videos?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar p-3.5 bg-[#090514] border-t border-white/[0.06]">
              {trailer.videos.slice(0, 6).map((v) => (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => setSelectedKey(v.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                    activeKey === v.key
                      ? "bg-[#e80054] border-[#ff2474] text-white"
                      : "bg-white/[0.05] border-white/[0.08] text-[#bfb7d4] hover:text-white hover:bg-white/[0.1]"
                  }`}
                >
                  {v.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
