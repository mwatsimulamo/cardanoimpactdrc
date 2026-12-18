/**
 * Limites d'upload admin : images, texte riche.
 * Le site tourne sur Vercel, qui refuse toute requête ou réponse de plus de 4,5 Mo.
 * Une image doit donc rester sous 4 Mo pour être envoyée puis servie par /media.
 */
export const IMAGE_MAX_MB = 4;
export const IMAGE_MAX_BYTES = IMAGE_MAX_MB * 1024 * 1024;

export const IMAGE_LIMIT_DETAIL = `L'image doit être un JPEG, PNG ou WebP de ${IMAGE_MAX_MB} Mo au plus.`;
