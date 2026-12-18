import { ResultsSpotlightDialog } from "@/components/ResultsSpotlightDialog";
import type { Dictionary } from "@/content/types";
import { localePath, type Locale } from "@/lib/locales";
import { readPublishedResult } from "@/lib/published-records";
import { resultDisplayName } from "@/lib/team-display";

/**
 * Annonce des résultats à l'arrivée sur le site.
 * Rien n'est rendu tant que les résultats ne sont pas publiés dans l'admin.
 */
export async function ResultsSpotlight({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const result = await readPublishedResult();
  if (result === null) {
    return null;
  }

  const podium = result.places
    .filter((place) => place.place <= 3)
    .map((place) => ({
      place: place.place,
      name: resultDisplayName(place.name),
      label: dictionary.participatingTeams.places[place.place - 1] ?? `${place.place}`,
    }));

  return (
    <ResultsSpotlightDialog
      // La clé change si le podium change : une nouvelle publication se montre à nouveau.
      storageKey={`results-spotlight:${podium.map((item) => item.name).join("|")}`}
      podium={podium}
      resultsHref={localePath(locale, "resultats")}
      copy={{
        eyebrow: dictionary.results.eyebrow,
        title: dictionary.results.spotlightTitle,
        lede: dictionary.results.spotlightLede,
        cta: dictionary.results.spotlightCta,
        close: dictionary.results.spotlightClose,
        reopen: dictionary.results.spotlightReopen,
      }}
    />
  );
}
