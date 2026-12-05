"use client";

import { useEffect, useId, useRef, useState } from "react";
import { justifiedText } from "@/components/classes";
import { OriginalImage } from "@/components/OriginalImage";
import { StatusMessage } from "@/components/StatusMessage";
import type { Dictionary } from "@/content/types";

export type PublicGalleryItem = {
  id: string;
  src: string;
  description: string;
};

export function PublicGallery({
  dictionary,
  items = [],
  status = "ready",
}: {
  dictionary: Dictionary;
  items?: readonly PublicGalleryItem[];
  status?: "loading" | "error" | "ready";
}) {
  const copy = dictionary.gallery;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [index, setIndex] = useState(0);
  const [request, setRequest] = useState(0);
  const active = items[index] ?? items[0];

  useEffect(() => {
    if (request === 0) {
      return;
    }

    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [request]);

  if (status === "loading") {
    return (
      <div className="mt-8">
        <StatusMessage>{copy.loading}</StatusMessage>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mt-8">
        <StatusMessage tone="danger">{copy.error}</StatusMessage>
      </div>
    );
  }

  if (items.length === 0) {
    return <p className={`mt-8 ${justifiedText}`}>{copy.empty}</p>;
  }

  function openAt(nextIndex: number) {
    setIndex(nextIndex);
    setRequest((current) => current + 1);
  }

  return (
    <>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item, itemIndex) => {
          const caption = item.description.trim();

          return (
            <li key={item.id}>
              <button
                type="button"
                className="gallery-frame group relative block w-full overflow-hidden rounded-2xl bg-surface/70 text-left shadow-[0_12px_28px_rgb(2_12_40_/_28%)] ring-1 ring-white/10 outline-none transition-[box-shadow] duration-300 ease-out hover:shadow-[0_18px_40px_rgb(2_12_40_/_42%)] focus-visible:ring-2 focus-visible:ring-brand"
                onClick={() => openAt(itemIndex)}
                aria-haspopup="dialog"
              >
                <OriginalImage
                  src={item.src}
                  alt={caption || ""}
                  className="gallery-shot aspect-[4/3] w-full object-contain"
                />
                {caption ? (
                  <>
                    <div
                      aria-hidden="true"
                      className="gallery-veil pointer-events-none absolute inset-0 bg-[#020b1f]/0 transition-colors duration-300 ease-out group-hover:bg-[#020b1f]/48 group-focus-visible:bg-[#020b1f]/48"
                    />
                    <span className="gallery-caption pointer-events-none absolute inset-0 flex items-center justify-center p-5 text-center">
                      <span className="line-clamp-4 max-w-[16rem] text-[0.9375rem] font-medium leading-[1.45] text-white md:text-[1rem]">
                        {caption}
                      </span>
                    </span>
                  </>
                ) : null}
                <span className="sr-only">{dictionary.activities.enlarge}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <dialog
        ref={dialogRef}
        className="w-[min(72rem,calc(100%-2rem))] border border-line bg-canvas p-4 text-ink backdrop:bg-[#050b1f]/80"
        aria-labelledby={titleId}
        onClose={() => setIndex(0)}
      >
        <div className="flex items-center justify-between gap-4">
          <p id={titleId} className="text-base font-semibold">
            {active?.description.trim() || dictionary.gallery.title}
          </p>
          <button
            type="button"
            className="min-h-11 px-3 text-[0.9375rem] font-semibold text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            onClick={() => dialogRef.current?.close()}
          >
            {dictionary.activities.closeImage}
          </button>
        </div>
        {active ? (
          <OriginalImage
            src={active.src}
            alt={active.description.trim()}
            className="mt-4 max-h-[min(85vh,48rem)] w-full object-contain"
          />
        ) : null}
      </dialog>
    </>
  );
}
