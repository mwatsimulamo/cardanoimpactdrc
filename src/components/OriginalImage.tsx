export function OriginalImage({
  src,
  alt,
  className,
  eager = false,
}: {
  src: string;
  alt: string;
  className: string;
  /** Image visible dès l'ouverture (en-tête, visionneuse) : chargée tout de suite. */
  eager?: boolean;
}) {
  return (
    // L'original est servi tel quel. Aucune recompression ni transformation n'est appliquée.
    // Hors de l'écran, il n'est chargé qu'à l'approche (connexion lente à Goma).
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" />
  );
}
