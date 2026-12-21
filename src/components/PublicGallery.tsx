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

/**
 * Repliée, la grille montre 4 lignes : 4 photos sur téléphone (1 colonne), 8 sur tablette (2), 12 sur ordinateur (3).
 * Les photos masquées ne se chargent pas (chargement différé) tant que la grille n'est pas dépliée.
 */
const ROWS = 4;
const COLLAPSED = { phone: ROWS, tablet: ROWS * 2, desktop: ROWS * 3 } as const;

function hiddenWhenCollapsed(index: number) {
  return [
    index >= COLLAPSED.phone ? "max-sm:hidden" : "",
    index >= COLLAPSED.tablet ? "sm:max-lg:hidden" : "",
    index >= COLLAPSED.desktop ? "lg:hidden" : "",
  ].join(" ");
}

function toggleVisibility(count: number) {
  return [
    count > COLLAPSED.phone ? "" : "max-sm:hidden",
    count > COLLAPSED.tablet ? "" : "sm:max-lg:hidden",
    count > COLLAPSED.desktop ? "" : "lg:hidden",
  ].join(" ");
}

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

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
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const touchStart = useRef<number | null>(null);
  const count = items.length;
  const active = items[index] ?? items[0];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const onKey = (event: KeyboardEvent) => {
      if (!dialog.open) {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((current) => (current + 1) % Math.max(count, 1));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((current) => (current - 1 + Math.max(count, 1)) % Math.max(count, 1));
      }
    };
    dialog.addEventListener("keydown", onKey);
    return () => dialog.removeEventListener("keydown", onKey);
  }, [count]);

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

  if (count === 0) {
    return <p className={`mt-8 ${justifiedText}`}>{copy.empty}</p>;
  }

  function openAt(nextIndex: number) {
    setIndex(nextIndex);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }

  function step(delta: number) {
    setIndex((current) => (current + delta + count) % count);
  }

  const position = copy.position.replace("{index}", String(index + 1)).replace("{count}", String(count));

  return (
    <>
      <p className="mt-6 text-[0.9375rem] font-semibold text-muted">
        {count === 1 ? copy.photoOne : copy.photoMany.replace("{count}", String(count))}
      </p>

      <ul ref={listRef} className="mt-4 grid scroll-mt-28 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, itemIndex) => {
          const caption = item.description.trim();

          return (
            <li key={item.id} className={expanded ? undefined : hiddenWhenCollapsed(itemIndex)}>
              <button
                type="button"
                className={`group flex w-full flex-col overflow-hidden rounded-xl border border-line bg-canvas text-left transition-colors duration-150 hover:border-brand ${focusRing}`}
                onClick={() => openAt(itemIndex)}
                aria-haspopup="dialog"
              >
                <span className="relative block aspect-[4/3] w-full overflow-hidden bg-[#020b1f]/40">
                  <OriginalImage src={item.src} alt={caption} className="h-full w-full object-cover" />
                  {caption ? (
                    // Ordinateur (souris) : la description apparaît au survol, sur un voile sombre.
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 hidden items-center justify-center bg-[#020b1f]/0 p-5 text-center opacity-0 transition-[opacity,background-color] duration-200 group-hover:bg-[#020b1f]/70 group-hover:opacity-100 group-focus-visible:bg-[#020b1f]/70 group-focus-visible:opacity-100 [@media(hover:hover)]:flex"
                    >
                      <span className="line-clamp-5 max-w-[18rem] text-[1rem] font-semibold leading-[1.45] text-white">
                        {caption}
                      </span>
                    </span>
                  ) : null}
                </span>
                {caption ? (
                  // Téléphone et tablette (pas de survol) : la description reste sous la photo.
                  <span className="block px-4 py-3 [@media(hover:hover)]:hidden">
                    <span className="line-clamp-2 text-[0.9375rem] leading-[1.45] text-ink">{caption}</span>
                  </span>
                ) : null}
                <span className="sr-only">{dictionary.activities.enlarge}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className={`mt-6 justify-center ${count > COLLAPSED.phone ? "flex" : "hidden"} ${toggleVisibility(count)}`}>
        <button
          type="button"
          aria-expanded={expanded}
          className={`inline-flex min-h-12 items-center justify-center rounded-[2px] border border-line bg-canvas px-6 text-[0.9375rem] font-semibold text-ink transition-colors duration-150 hover:bg-surface ${focusRing}`}
          onClick={() => {
            if (expanded) {
              listRef.current?.scrollIntoView({ block: "start" });
            }
            setExpanded((current) => !current);
          }}
        >
          {expanded ? copy.showLess : copy.showMore}
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className="m-auto w-[min(72rem,calc(100%-1rem))] border border-line bg-canvas p-3 text-ink backdrop:bg-[#050b1f]/85 md:p-4"
        aria-labelledby={titleId}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-[0.9375rem] font-semibold tabular-nums text-muted" aria-live="polite">
            {position}
          </p>
          <button
            type="button"
            className={`min-h-11 px-3 text-[0.9375rem] font-semibold text-ink ${focusRing}`}
            onClick={() => dialogRef.current?.close()}
          >
            {dictionary.activities.closeImage}
          </button>
        </div>

        {active ? (
          <div
            className="relative mt-3 flex items-center justify-center bg-[#020b1f]/50"
            onTouchStart={(event) => {
              touchStart.current = event.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              const start = touchStart.current;
              const end = event.changedTouches[0]?.clientX;
              touchStart.current = null;
              if (start !== null && end !== undefined && Math.abs(end - start) > 50) {
                step(end < start ? 1 : -1);
              }
            }}
          >
            <OriginalImage
              key={active.id}
              src={active.src}
              alt={active.description.trim()}
              className="max-h-[min(78vh,46rem)] w-full object-contain"
              eager
            />
          </div>
        ) : null}

        <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <p id={titleId} className="text-[1rem] leading-[1.55] text-ink md:max-w-[44rem]">
            {active?.description.trim() || copy.title}
          </p>
          {count > 1 ? (
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[2px] border border-line px-4 text-[0.9375rem] font-semibold text-ink transition-colors duration-150 hover:bg-surface md:flex-none ${focusRing}`}
                onClick={() => step(-1)}
              >
                <span aria-hidden="true">←</span>
                {copy.previous}
              </button>
              <button
                type="button"
                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[2px] bg-action px-4 text-[0.9375rem] font-semibold text-white transition-colors duration-150 hover:bg-action-hover md:flex-none ${focusRing}`}
                onClick={() => step(1)}
              >
                {copy.next}
                <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : null}
        </div>
        {count > 1 ? <p className="mt-2 text-[0.8125rem] text-muted">{copy.swipeHint}</p> : null}
      </dialog>
    </>
  );
}
