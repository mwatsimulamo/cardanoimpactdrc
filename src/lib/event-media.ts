/** Médias publics de la session en présentiel de Goma (décembre 2026). */
export const eventMedia = {
  allPhotosUrl: "https://drive.google.com/drive/folders/1jnqco5fm2ORPFCK2WQIl0aNaMh9O9262?usp=sharing",
  photoCount: 462,
  videoId: "k7Qr_cJ2eiM",
} as const;

export const eventVideoEmbedUrl = `https://www.youtube-nocookie.com/embed/${eventMedia.videoId}?rel=0`;
export const eventVideoWatchUrl = `https://www.youtube.com/watch?v=${eventMedia.videoId}`;
