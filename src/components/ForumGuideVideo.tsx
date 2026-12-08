import { ExternalLink } from "@/components/ExternalLink";
import { forumGuideEmbedUrl, forumGuideWatchUrl } from "@/lib/forum-guide-video";

export function ForumGuideVideo({
  title,
  lede,
  openLabel,
  newTabLabel,
  tone = "light",
}: {
  title: string;
  lede: string;
  openLabel: string;
  newTabLabel: string;
  tone?: "light" | "dark";
}) {
  const shell =
    tone === "dark"
      ? "overflow-hidden rounded-xl border border-white/15 bg-[#071433]/70"
      : "overflow-hidden rounded-xl border border-[#c5d0e0] bg-[#f7f9fc]";
  const titleClass = tone === "dark" ? "text-white" : "text-[#1b2430]";
  const ledeClass = tone === "dark" ? "text-white/85" : "text-[#1b2430]";

  return (
    <figure id="guide-forum-video" className={`mt-8 scroll-mt-28 ${shell}`}>
      <div className="px-5 pt-5 md:px-6 md:pt-6">
        <figcaption>
          <p className={`text-[1.0625rem] font-semibold leading-snug ${titleClass}`}>{title}</p>
          <p className={`mt-2 text-[0.9375rem] leading-[1.55] ${ledeClass}`}>{lede}</p>
        </figcaption>
      </div>
      <div className="relative mt-4 aspect-video w-full bg-black/90">
        <iframe
          className="absolute inset-0 h-full w-full border-0"
          src={forumGuideEmbedUrl}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <p className="px-5 py-4 text-[0.875rem] leading-[1.5] md:px-6">
        <ExternalLink href={forumGuideWatchUrl} newTabLabel={newTabLabel}>
          {openLabel}
        </ExternalLink>
      </p>
    </figure>
  );
}
