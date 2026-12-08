"use client";

import { useEffect, useId, useState } from "react";
import { ExternalLink } from "@/components/ExternalLink";
import { forumGuideEmbedUrl, forumGuideWatchUrl } from "@/lib/forum-guide-video";

const INLINE_VIDEO_ID = "guide-forum-video";

export function ForumGuideVideoDock({
  title,
  lede,
  openLabel,
  watchLabel,
  closeLabel,
  newTabLabel,
}: {
  title: string;
  lede: string;
  openLabel: string;
  watchLabel: string;
  closeLabel: string;
  newTabLabel: string;
}) {
  const panelId = useId();
  const [expanded, setExpanded] = useState(false);
  const [inlineVisible, setInlineVisible] = useState(false);

  useEffect(() => {
    const node = document.getElementById(INLINE_VIDEO_ID);
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInlineVisible(Boolean(entry?.isIntersecting));
      },
      { rootMargin: "-12% 0px -12% 0px", threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (inlineVisible) {
      setExpanded(false);
    }
  }, [inlineVisible]);

  if (inlineVisible) {
    return null;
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
              <div className="min-w-0">
                <p id={panelId} className="text-[0.9375rem] font-semibold leading-snug text-[#1b2430]">
                  {title}
                </p>
                <p className="mt-1 text-[0.8125rem] leading-[1.45] text-[#3e4c63]">{lede}</p>
              </div>
              <button
                type="button"
                className="shrink-0 rounded-lg px-2.5 py-1.5 text-[0.8125rem] font-semibold text-[#0033ad] transition-colors hover:bg-[#eef3fb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033ad]"
                onClick={() => setExpanded(false)}
              >
                {closeLabel}
              </button>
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
            <p className="px-4 py-3 text-[0.8125rem] leading-[1.45]">
              <ExternalLink href={forumGuideWatchUrl} newTabLabel={newTabLabel}>
                {openLabel}
              </ExternalLink>
            </p>
          </div>
        ) : (
          <button
            type="button"
            className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-[#f7f9fc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033ad]"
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
        )}
      </div>
    </div>
  );
}
