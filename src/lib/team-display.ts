/**
 * Noms courts affichés en public (résultats, accueil, annonce), quand le nom enregistré est un
 * titre de recherche complet. Comparaison sans tenir compte de la casse.
 */
const resultNameOverrides: readonly { startsWith: string; display: string }[] = [
  { startsWith: "traçabilité des médicaments", display: "Traçabilité des médicaments" },
];

export function resultDisplayName(name: string): string {
  const normalized = name.normalize("NFC").trim().toLocaleLowerCase("fr");
  const match = resultNameOverrides.find((item) => normalized.startsWith(item.startsWith));
  return match ? match.display : name;
}
