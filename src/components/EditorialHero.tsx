import { OriginalImage } from "@/components/OriginalImage";

/** Image d'ouverture : cadre stable, pas trop haute, lisible sur mobile et bureau. */
export function EditorialHero({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption?: string;
}) {
  return (
    <figure className="overflow-hidden rounded-xl bg-canvas">
      <div className="relative mx-auto aspect-[16/9] max-h-[22rem] w-full overflow-hidden md:max-h-[26rem]">
        <OriginalImage src={src} alt={alt} className="h-full w-full object-cover" />
      </div>
      {caption ? <figcaption className="px-4 py-2.5 text-[0.875rem] leading-[1.5] text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
