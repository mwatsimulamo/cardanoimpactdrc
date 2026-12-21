import type { Locale } from "@/lib/locales";

/** Rapport de recherche 2026 : fichiers servis depuis public/rapport. */
export type ReportFile = {
  locale: Locale;
  pdf: string;
  cover: string;
  /** Taille affichée (le fichier est statique, elle ne change pas). */
  size: Record<Locale, string>;
  /** Nom proposé au téléchargement. */
  downloadName: string;
};

export const reportFiles: readonly ReportFile[] = [
  {
    locale: "fr",
    pdf: "/rapport/cardano-rdc-rapport-2026-fr.pdf",
    cover: "/rapport/couverture-fr.webp",
    size: { fr: "2,8 Mo", en: "2.8 MB" },
    downloadName: "Cardano-RDC-rapport-2026.pdf",
  },
  {
    locale: "en",
    pdf: "/rapport/cardano-drc-report-2026-en.pdf",
    cover: "/rapport/cover-en.webp",
    size: { fr: "2,7 Mo", en: "2.7 MB" },
    downloadName: "Cardano-DRC-report-2026.pdf",
  },
];

/** La version de la langue de la page vient en premier. */
export function reportFilesFor(locale: Locale): readonly ReportFile[] {
  return [...reportFiles].sort((left, right) => Number(right.locale === locale) - Number(left.locale === locale));
}
