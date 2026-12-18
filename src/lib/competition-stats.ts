/**
 * Répartition des équipes qui ont publié un article (bilan de la phase de
 * recherche, 9 équipes). Ces données ne sont pas en base : on les met à jour
 * ici. Les pourcentages sont calculés à l'affichage.
 */
export const researchTeamsTotal = 9;

/**
 * Chiffres du programme (formation, atelier, communauté), saisis à la main.
 * `plus` affiche « + » après le nombre (valeur minimale).
 */
export const programFigures = [
  { key: "sessions", value: 2, plus: false },
  { key: "sessionParticipants", value: 40, plus: true },
  { key: "workshopParticipants", value: 40, plus: true },
  { key: "forumAccounts", value: 30, plus: true },
  { key: "wallets", value: 10, plus: true },
] as const;

export type ProgramFigureKey = (typeof programFigures)[number]["key"];

export const teamsByCity = [
  { city: "Goma", province: "north", teams: 6 },
  { city: "Butembo", province: "north", teams: 2 },
  { city: "Bukavu", province: "south", teams: 1 },
] as const;

export const sectorKeys = ["education", "finance", "land", "humanitarian", "health", "trade", "culture"] as const;

export type SectorKey = (typeof sectorKeys)[number];

export const teamsBySector: readonly { sector: SectorKey; teams: number }[] = [
  { sector: "education", teams: 3 },
  { sector: "finance", teams: 1 },
  { sector: "land", teams: 1 },
  { sector: "humanitarian", teams: 1 },
  { sector: "health", teams: 1 },
  { sector: "trade", teams: 1 },
  { sector: "culture", teams: 1 },
];

export function percentOf(part: number, total: number = researchTeamsTotal): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}
