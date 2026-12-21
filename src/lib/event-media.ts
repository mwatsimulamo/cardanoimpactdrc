/** Médias publics de la session en présentiel de Goma (décembre 2026). */
export const eventMedia = {
  allPhotosUrl: "https://drive.google.com/drive/folders/1jnqco5fm2ORPFCK2WQIl0aNaMh9O9262?usp=sharing",
  photoCount: 462,
  videoId: "k7Qr_cJ2eiM",
} as const;

export const eventVideoEmbedUrl = `https://www.youtube-nocookie.com/embed/${eventMedia.videoId}?rel=0`;
export const eventVideoWatchUrl = `https://www.youtube.com/watch?v=${eventMedia.videoId}`;

type FeaturedPhoto = { file: string; caption: { fr: string; en: string } };

/** Sélection de la session de Goma, affichée en tête de la galerie, avant les photos déposées depuis l'admin. */
const featuredPhotos: readonly FeaturedPhoto[] = [
  { file: "01-photo-de-groupe", caption: { fr: "Photo de groupe des participants à la session en présentiel de Goma.", en: "Group photo of the participants at the in-person session in Goma." } },
  { file: "02-ouverture-du-programme", caption: { fr: "Ouverture de la journée : présentation du programme.", en: "Opening of the day: presenting the programme." } },
  { file: "03-salle-de-formation", caption: { fr: "Les participants installés pour la formation.", en: "Participants settled in for the training." } },
  { file: "04-session-cardano-for-beginners", caption: { fr: "Un formateur présente l'écosystème Cardano.", en: "A trainer talking about the Cardano ecosystem." } },
  { file: "05-entraide-entre-participants", caption: { fr: "Entraide entre participants pendant les exercices.", en: "Participants helping each other during the exercises." } },
  { file: "06-pratique-sur-ordinateur", caption: { fr: "Pratique sur ordinateur pendant l'atelier.", en: "Hands-on practice on laptops during the workshop." } },
  { file: "07-participante-et-son-enfant", caption: { fr: "Une participante explique aux autres dans la salle.", en: "A participant explaining to others in the room." } },
  { file: "22-equipe-presente", caption: { fr: "Une équipe présente son travail.", en: "A team presenting." } },
  { file: "16-gouvernance-cardano", caption: { fr: "Un formateur explique la gouvernance de Cardano.", en: "A trainer explaining Cardano governance." } },
  { file: "09-pitch-d-une-equipe", caption: { fr: "Une équipe présente son travail.", en: "A team presenting." } },
  { file: "23-equipe-presente", caption: { fr: "Une équipe présente son travail.", en: "A team presenting." } },
  { file: "24-equipe-presente", caption: { fr: "Une équipe présente son travail.", en: "A team presenting." } },
  { file: "25-equipe-presente", caption: { fr: "Une équipe présente son travail.", en: "A team presenting." } },
  { file: "26-equipe-presente", caption: { fr: "Une équipe présente son travail.", en: "A team presenting." } },
  { file: "10-salle-pleine", caption: { fr: "La salle au complet.", en: "A full room." } },
  { file: "11-pause-dejeuner", caption: { fr: "La pause déjeuner.", en: "The lunch break." } },
  { file: "12-remise-des-t-shirts", caption: { fr: "Une équipe avec ses t-shirts Cardano.", en: "A team with its Cardano T-shirts." } },
  { file: "18-equipe-t-shirts", caption: { fr: "Une équipe avec ses t-shirts Cardano.", en: "A team with its Cardano T-shirts." } },
  { file: "19-equipe-t-shirts", caption: { fr: "Une équipe avec ses t-shirts Cardano.", en: "A team with its Cardano T-shirts." } },
  { file: "20-equipe-t-shirts", caption: { fr: "Une équipe avec ses t-shirts Cardano.", en: "A team with its Cardano T-shirts." } },
  { file: "21-equipe-t-shirts", caption: { fr: "Une équipe avec ses t-shirts Cardano.", en: "A team with its Cardano T-shirts." } },
  { file: "13-participantes-devant-le-roll-up", caption: { fr: "Des participantes devant le roll-up du programme.", en: "Participants in front of the programme roll-up." } },
  { file: "17-jury-et-ambassadeurs", caption: { fr: "Deux membres du jury et deux Ambassadeurs Cardano.", en: "Two jury members and two Cardano Ambassadors." } },
  { file: "14-moment-de-detente", caption: { fr: "Un moment de détente après la session.", en: "A relaxed moment after the session." } },
  { file: "15-equipe-devant-les-roll-ups", caption: { fr: "Participants réunis devant les roll-ups à la fin de la journée.", en: "Participants gathered by the roll-ups at the end of the day." } },
];

export function featuredGalleryItems(locale: "fr" | "en") {
  return featuredPhotos.map((photo) => ({
    id: `goma-2026-${photo.file}`,
    src: `/galerie/goma-2026-${photo.file}.jpg`,
    description: photo.caption[locale],
  }));
}
