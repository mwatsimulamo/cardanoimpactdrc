import { IMAGE_MAX_BYTES } from "@/lib/upload-limits";

/*
 * Préparation d'une photo dans le navigateur, avant l'envoi.
 * - JPEG, PNG ou WebP sous la limite : l'original part tel quel.
 * - Plus lourde, ou dans un autre format lisible par le navigateur (HEIC sur
 *   iPhone et Safari, AVIF, GIF…) : convertie en JPEG de haute qualité, côté
 *   long limité, jusqu'à passer sous la limite de Vercel.
 */

const KEPT_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const STEPS: readonly { edge: number; quality: number }[] = [
  { edge: 3200, quality: 0.9 },
  { edge: 2560, quality: 0.88 },
  { edge: 2560, quality: 0.8 },
  { edge: 2048, quality: 0.8 },
  { edge: 1600, quality: 0.78 },
];

export type PreparedImage =
  | { status: "ok"; file: File; note: string }
  | { status: "error"; message: string };

export function formatMegabytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;
}

export async function prepareImage(file: File): Promise<PreparedImage> {
  if (KEPT_TYPES.has(file.type) && file.size <= IMAGE_MAX_BYTES) {
    return { status: "ok", file, note: `Original conservé (${formatMegabytes(file.size)}).` };
  }

  const bitmap = await decode(file);
  if (!bitmap) {
    return {
      status: "error",
      message: `« ${file.name} » ne peut pas être lue par ce navigateur. Exportez-la en JPEG, ou envoyez-la depuis un téléphone.`,
    };
  }

  try {
    for (const step of STEPS) {
      const blob = await encode(bitmap, step.edge, step.quality);
      if (blob && blob.size <= IMAGE_MAX_BYTES) {
        const name = `${file.name.replace(/\.[^.]+$/, "") || "photo"}.jpg`;
        return {
          status: "ok",
          file: new File([blob], name, { type: "image/jpeg", lastModified: file.lastModified }),
          note: `Photo allégée automatiquement : ${formatMegabytes(file.size)} → ${formatMegabytes(blob.size)}.`,
        };
      }
    }
  } finally {
    if ("close" in bitmap) {
      bitmap.close();
    }
  }

  return { status: "error", message: `« ${file.name} » reste trop lourde, même allégée.` };
}

type Decoded = ImageBitmap | HTMLImageElement;

async function decode(file: File): Promise<Decoded | null> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Safari ancien : passer par un élément <img>.
  }

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function encode(source: Decoded, edge: number, quality: number): Promise<Blob | null> {
  const width = "naturalWidth" in source ? source.naturalWidth : source.width;
  const height = "naturalHeight" in source ? source.naturalHeight : source.height;
  const scale = Math.min(1, edge / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    return Promise.resolve(null);
  }

  // Fond blanc : un PNG transparent ne devient pas noir en JPEG.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}
