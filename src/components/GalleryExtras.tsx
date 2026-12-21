import type { Dictionary } from "@/content/types";
import { eventMedia, eventVideoEmbedUrl, eventVideoWatchUrl } from "@/lib/event-media";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8EAFFF]";

function ExternalIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M9 3h4v4M13 3 7.5 8.5M11.5 9.5V13H3V4.5h3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Fin de la galerie : lien vers l'album complet, puis la vidéo des grands moments. */
export function GalleryExtras({
  dictionary,
  headingLevel,
}: {
  dictionary: Dictionary;
  headingLevel: 2 | 3;
}) {
  const copy = dictionary.gallery;
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <div className="mt-12 flex flex-col gap-12 md:mt-16 md:gap-16">
      <div className="flex flex-col gap-5 rounded-xl border border-line border-t-[3px] border-t-[#F7D117] bg-canvas p-5 md:flex-row md:items-center md:justify-between md:gap-8 md:p-7">
        <div className="min-w-0">
          <Heading className="text-[1.25rem] font-semibold leading-tight text-ink md:text-[1.375rem]">
            {copy.allPhotosTitle}
          </Heading>
          <p className="mt-1.5 max-w-[44rem] text-[1rem] leading-[1.55] text-muted">
            {copy.allPhotosText.replace("{count}", String(eventMedia.photoCount))}
          </p>
        </div>
        <a
          href={eventMedia.allPhotosUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-[2px] bg-action px-6 text-[0.9375rem] font-semibold text-white transition-colors duration-150 hover:bg-action-hover ${focusRing}`}
        >
          {copy.allPhotosCta}
          <ExternalIcon />
        </a>
      </div>

      <div>
        <Heading className="text-[1.5rem] font-semibold leading-tight text-ink md:text-[1.75rem]">
          {copy.videoTitle}
        </Heading>
        <p className="mt-2 max-w-[44rem] text-[1rem] leading-[1.55] text-muted md:text-[1.0625rem]">{copy.videoText}</p>
        <div className="mt-6 aspect-video w-full overflow-hidden rounded-xl border border-line bg-[#050b1f]">
          <iframe
            src={eventVideoEmbedUrl}
            title={copy.videoFrameTitle}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="h-full w-full"
          />
        </div>
        <a
          href={eventVideoWatchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-4 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-[#8EAFFF] underline underline-offset-4 hover:text-white ${focusRing}`}
        >
          {copy.videoWatch}
          <ExternalIcon />
        </a>
      </div>
    </div>
  );
}
