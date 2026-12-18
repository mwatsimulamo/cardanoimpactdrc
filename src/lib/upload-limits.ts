/** Limites d'upload admin : images, texte riche. */
export const IMAGE_MAX_MB = 8;
export const IMAGE_MAX_BYTES = IMAGE_MAX_MB * 1024 * 1024;

export const IMAGE_LIMIT_DETAIL = `L'image doit être un JPEG, PNG ou WebP de ${IMAGE_MAX_MB} Mo au plus.`;
