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

  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const caption = item.description.trim();

        return (
          <li key={item.id}>
            <figure
              tabIndex={caption ? 0 : undefined}
              className="gallery-frame group relative overflow-hidden rounded-2xl bg-surface/70 shadow-[0_12px_28px_rgb(2_12_40_/_28%)] ring-1 ring-white/10 outline-none transition-[box-shadow] duration-300 ease-out hover:shadow-[0_18px_40px_rgb(2_12_40_/_42%)] focus-visible:ring-2 focus-visible:ring-brand"
            >
              <OriginalImage
                src={item.src}
                alt={caption || ""}
                className="gallery-shot aspect-[4/3] w-full object-cover"
              />
              {caption ? (
                <>
                  <div
                    aria-hidden="true"
                    className="gallery-veil pointer-events-none absolute inset-0 bg-[#020b1f]/0 transition-colors duration-300 ease-out group-hover:bg-[#020b1f]/48 group-focus-visible:bg-[#020b1f]/48"
                  />
                  <figcaption className="gallery-caption pointer-events-none absolute inset-0 flex items-center justify-center p-5 text-center">
                    <span className="line-clamp-4 max-w-[16rem] text-[0.9375rem] font-medium leading-[1.45] text-white md:text-[1rem]">
                      {caption}
                    </span>
                  </figcaption>
                </>
              ) : null}
            </figure>
          </li>
        );
      })}
    </ul>
  );
}
