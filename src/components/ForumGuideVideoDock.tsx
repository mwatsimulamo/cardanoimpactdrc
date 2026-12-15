"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { primaryLink } from "@/components/classes";
import {
  FORUM_GUIDE_DOCK_HIDDEN_KEY,
  forumGuideEmbedUrl,
  forumGuideWatchUrl,
} from "@/lib/forum-guide-video";

const INLINE_VIDEO_ID = "guide-forum-video";
const DOCK_HIDDEN_EVENT = "forum-guide-dock-hidden";

function subscribeDockHidden(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(DOCK_HIDDEN_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(DOCK_HIDDEN_EVENT, onStoreChange);
  };
}

function readDockHidden() {
  try {
    return window.localStorage.getItem(FORUM_GUIDE_DOCK_HIDDEN_KEY) === "1";
  } catch {
    return false;
  }
}

function writeDockHidden(next: boolean) {
  try {
    if (next) {
      window.localStorage.setItem(FORUM_GUIDE_DOCK_HIDDEN_KEY, "1");
    } else {
      window.localStorage.removeItem(FORUM_GUIDE_DOCK_HIDDEN_KEY);
    }
  } catch {
    /* ignore quota / private mode */
  }
  window.dispatchEvent(new Event(DOCK_HIDDEN_EVENT));
}

function subscribeClientReady() {
  return () => {};
}

export function ForumGuideVideoDock({
  title,
  openLabel,
  watchLabel,
  closeLabel,
  hideLabel,
  showLabel,
  newTabLabel,
}: {
  title: string;
  openLabel: string;
  watchLabel: string;
  closeLabel: string;
  hideLabel: string;
  showLabel: string;
  newTabLabel: string;
}) {
  const panelId = useId();
  const ready = useSyncExternalStore(subscribeClientReady, () => true, () => false);
  const hidden = useSyncExternalStore(subscribeDockHidden, readDockHidden, () => false);
  const [expanded, setExpanded] = useState(false);
  const [inlineVisible, setInlineVisible] = useState(false);

  useEffect(() => {
    const node = document.getElementById(INLINE_VIDEO_ID);
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setInlineVisible(visible);
        if (visible) {
          setExpanded(false);
        }
      },
      { rootMargin: "-12% 0px -12% 0px", threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function persistHidden(next: boolean) {
    setExpanded(false);
    writeDockHidden(next);
  }

  if (!ready || inlineVisible) {
    return null;
  }

  if (hidden) {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-end p-3 sm:p-4 md:p-5">
        <button
          type="button"
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#c5d0e0] bg-white px-3.5 py-2.5 text-[0.8125rem] font-semibold text-[#0033ad] shadow-[0_10px_24px_rgb(15_28_63_/_18%)] transition-colors hover:bg-[#f7f9fc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033ad]"
          onClick={() => persistHidden(false)}
          aria-label={showLabel}
        >
          <span
            aria-hidden="true"
            className="inline-flex size-7 items-center justify-center rounded-full bg-[#0033ad] text-white"
          >
            <svg viewBox="0 0 24 24" className="ml-0.5 size-3.5 fill-current" aria-hidden="true">
              <path d="M8.25 6.75v10.5L18 12 8.25 6.75Z" />
            </svg>
          </span>
          {showLabel}
        </button>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-end p-3 sm:p-4 md:p-5">
      <div
        className={`pointer-events-auto w-full max-w-[22.5rem] overflow-hidden rounded-2xl border border-[#c5d0e0] bg-white shadow-[0_16px_40px_rgb(15_28_63_/_22%)] transition-[width,box-shadow] duration-200 ${
          expanded ? "sm:max-w-[26rem]" : ""
        }`}
      >
        {expanded ? (
          <div className="flex flex-col" role="dialog" aria-modal="false" aria-labelledby={panelId}>
            <div className="flex items-start justify-between gap-3 border-b border-[#d7deea] px-4 py-3">
              <p id={panelId} className="min-w-0 text-[0.9375rem] font-semibold leading-snug text-[#1b2430]">
                {title}
              </p>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  className="rounded-lg px-2.5 py-1.5 text-[0.8125rem] font-semibold text-[#0033ad] transition-colors hover:bg-[#eef3fb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033ad]"
                  onClick={() => setExpanded(false)}
                >
                  {closeLabel}
                </button>
                <button
                  type="button"
                  className="rounded-lg px-2.5 py-1.5 text-[0.8125rem] font-semibold text-[#3e4c63] transition-colors hover:bg-[#eef3fb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033ad]"
                  onClick={() => persistHidden(true)}
                >
                  {hideLabel}
                </button>
              </div>
            </div>
            <div className="relative aspect-video w-full bg-black">
              <iframe
                className="absolute inset-0 h-full w-full border-0"
                src={forumGuideEmbedUrl}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <div className="flex justify-center px-4 py-4">
              <a
                className={primaryLink}
                href={forumGuideWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {openLabel}
                <span className="sr-only"> ({newTabLabel})</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="flex items-stretch">
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-[#f7f9fc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033ad]"
              onClick={() => setExpanded(true)}
              aria-expanded={false}
              aria-controls={panelId}
            >
              <span
                aria-hidden="true"
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#0033ad] text-white shadow-[0_6px_16px_rgb(0_51_173_/_35%)]"
              >
                <svg viewBox="0 0 24 24" className="ml-0.5 size-5 fill-current" aria-hidden="true">
                  <path d="M8.25 6.75v10.5L18 12 8.25 6.75Z" />
                </svg>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.9375rem] font-semibold leading-snug text-[#1b2430]">{title}</span>
                <span className="mt-0.5 block text-[0.8125rem] font-semibold text-[#0033ad]">{watchLabel}</span>
              </span>
            </button>
            <button
              type="button"
              className="shrink-0 border-l border-[#d7deea] px-3 text-[0.8125rem] font-semibold text-[#3e4c63] transition-colors hover:bg-[#f7f9fc] hover:text-[#1b2430] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033ad]"
              onClick={() => persistHidden(true)}
              aria-label={hideLabel}
            >
              {hideLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
