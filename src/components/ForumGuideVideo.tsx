import { primaryLink } from "@/components/classes";
import { forumGuideEmbedUrl, forumGuideWatchUrl } from "@/lib/forum-guide-video";

export function ForumGuideVideo({
  title,
  openLabel,
  newTabLabel,
  tone = "light",
}: {
  title: string;
  openLabel: string;
  newTabLabel: string;
  tone?: "light" | "dark";
}) {
  const shell =
    tone === "dark"
      ? "overflow-hidden rounded-xl border border-white/15 bg-[#071433]/70"
      : "overflow-hidden rounded-xl border border-[#c5d0e0] bg-white";
  const titleClass = tone === "dark" ? "text-white" : "text-[#1b2430]";
  const buttonClass =
    tone === "dark"
      ? "inline-flex min-h-12 w-full items-center justify-center rounded-[2px] bg-[#F7D117] px-6 text-[0.9375rem] font-semibold text-[#0033AD] transition-colors duration-150 hover:bg-[#ffe45a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7D117] md:w-auto"
      : primaryLink;

  return (
    <figure id="guide-forum-video" className={`mt-8 scroll-mt-28 ${shell}`}>
      <div className="px-5 pt-5 md:px-6 md:pt-6">
        <figcaption>
          <p className={`text-center text-[1.0625rem] font-semibold leading-snug ${titleClass}`}>
            {title}
          </p>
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
      <div className="flex justify-center px-5 py-5 md:px-6">
        <a
          className={buttonClass}
          href={forumGuideWatchUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {openLabel}
          <span className="sr-only"> ({newTabLabel})</span>
        </a>
      </div>
    </figure>
  );
}
