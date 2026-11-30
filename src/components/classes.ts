export const textLink =
  "text-brand underline decoration-brand underline-offset-[2px] transition-colors duration-150 hover:text-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export const primaryLink =
  "inline-flex min-h-12 w-full items-center justify-center rounded-[2px] bg-action px-6 text-[0.9375rem] font-semibold text-white transition-colors duration-150 hover:bg-action-hover active:bg-action-pressed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:w-auto";

export const secondaryLink =
  "inline-flex min-h-12 w-full items-center justify-center rounded-[2px] border border-line bg-canvas px-6 text-[0.9375rem] font-semibold text-ink transition-colors duration-150 hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:w-auto";

export const headerAction =
  "inline-flex min-h-11 w-auto items-center justify-center rounded-[2px] bg-action px-4 text-[0.9375rem] font-semibold text-white transition-colors duration-150 hover:bg-action-hover active:bg-action-pressed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export const pageTitle =
  "text-[2.25rem] font-semibold leading-[1.15] text-ink md:text-[2.5rem] xl:text-[2.75rem]";

export const sectionTitle =
  "text-[1.5rem] font-semibold leading-[1.25] text-ink md:text-[1.75rem]";

export const blockTitle =
  "text-[1.25rem] font-semibold leading-[1.35] text-ink md:text-[1.5rem]";

/** Titre de carte éditoriale (liste fermée) : lisible sans écraser la vignette. */
export const cardTitle =
  "text-[1.125rem] font-semibold leading-[1.3] tracking-[-0.01em] text-ink md:text-[1.25rem] md:leading-[1.3]";

export const bodyText = "text-base leading-[1.7] text-ink md:text-[1.0625rem]";

export const justifiedText = `${bodyText} hyphens-auto text-pretty md:text-justify`;

/** Sous-texte d'une section à titre centré : reste centré (sans text-justify). */
export const sectionLede = `${bodyText} mx-auto max-w-3xl text-pretty text-center`;

export const supportText = "text-[0.9375rem] leading-[1.5] text-muted";

export const justifiedSupport = `${supportText} hyphens-auto text-pretty md:text-justify`;

/** Carte de contenu : léger rayon, bordure fine. Les boutons restent à 2px. */
export const surfaceCard = "rounded-xl border border-line bg-canvas";

export const casePanel = `${surfaceCard} px-5 py-6 md:px-8 md:py-8`;

export const measure = bodyText;

export const fieldLabel = "block text-[0.9375rem] font-semibold text-ink";

export const fieldControl =
  "mt-2 min-h-12 w-full rounded-[2px] border border-line bg-surface px-3 py-3 text-base text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:text-muted";

export const ghostButton =
  "inline-flex min-h-12 w-full items-center justify-center rounded-[2px] border border-transparent px-6 text-[0.9375rem] font-semibold text-brand transition-colors duration-150 hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:w-auto";
