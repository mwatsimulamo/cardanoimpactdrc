import { OriginalImage } from "@/components/OriginalImage";

/** Image d'ouverture : image entière visible, sans recadrage. */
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
      <div className="relative mx-auto flex max-h-[min(85vh,40rem)] w-full items-center justify-center overflow-hidden bg-[#020b1f]/35">
        <OriginalImage src={src} alt={alt} className="max-h-[min(85vh,40rem)] w-full object-contain" eager />
      </div>
      {caption ? <figcaption className="px-4 py-2.5 text-[0.875rem] leading-[1.5] text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
