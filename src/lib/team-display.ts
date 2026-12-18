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

/** Villes confirmées par l'organisation, prioritaires sur la saisie d'inscription. */
const resultCityOverrides: readonly { name: string; city: string }[] = [{ name: "cal", city: "Butembo" }];

/** Ville affichée aux résultats : correction connue, sinon la ville saisie, en casse lisible. */
export function resultCity(name: string, recorded: string): string | null {
  const normalized = name.normalize("NFC").trim().toLocaleLowerCase("fr");
  const match = resultCityOverrides.find((item) => normalized === item.name);
  if (match) {
    return match.city;
  }

  // « Ville Goma », « ville de Goma », « Ville : Goma » → « Goma ».
  const city = recorded
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/^ville(?:\s*:\s*|\s+de\s+|\s+d['’]\s*|\s+)(?=\S)/i, "")
    .trim();
  if (city.length === 0) {
    return null;
  }

  return city.toLocaleLowerCase("fr").replace(/(^|[\s-])(\p{L})/gu, (_, sep: string, letter: string) => sep + letter.toLocaleUpperCase("fr"));
}
