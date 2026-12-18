import "server-only";

import { canonicalOrigin } from "@/lib/metadata";
import type { Locale } from "@/lib/locales";
import type { MailRecipient } from "@/lib/email/rules";
import { renderMail, type MailBody } from "@/lib/email/template";
import { isRichText, sanitizeRichText } from "@/lib/rich-text";

const origin = canonicalOrigin;

/** First name for team greetings. Empty / invalid → generic Salut, / Hello, */
export function cleanMailFirstName(value?: string | null): string | null {
  const trimmed = (value ?? "").trim().replace(/\s+/g, " ");
  if (trimmed.length < 1 || trimmed.length > 40) {
    return null;
  }

  const first = trimmed.split(" ")[0] ?? "";
  if (!/^[\p{L}\p{M}'’-]+$/u.test(first)) {
    return null;
  }

  return first;
}

export function greeting(locale: Locale, firstName?: string | null): string {
  const name = cleanMailFirstName(firstName);
  if (locale === "en") {
    return name ? `Hello ${name},` : "Hello,";
  }

  return name ? `Salut ${name},` : "Salut,";
}

export function leaderRegistrationMail(input: {
  locale: Locale;
  teamName: string;
  accessCode: string;
  firstName?: string | null;
}): MailBody {
  const space = `${origin}/${input.locale}/equipe`;
  if (input.locale === "en") {
    return renderMail({
      locale: "en",
      spotlight: true,
      preheader: `Your team ${input.teamName} is registered. Keep your access code.`,
      heading: greeting("en", input.firstName),
      paragraphs: [
        `Your team ${input.teamName} is now registered for the research competition.`,
        "Welcome — we look forward to the ideas and research your team will bring.",
        "Below is the team leader access code. Keep it carefully: it opens your team space and will not be shown again on a public page.",
      ],
      details: [{ label: "Team leader access code", value: input.accessCode }],
      action: { label: "Open your team space", href: space },
      closing: "See you soon,",
    });
  }

  return renderMail({
    locale: "fr",
    spotlight: true,
    preheader: `L'équipe ${input.teamName} est enregistrée. Conservez le code d'accès.`,
    heading: greeting("fr", input.firstName),
    paragraphs: [
      `L'équipe ${input.teamName} est maintenant enregistrée pour le concours de recherche.`,
      "Bienvenue — nous avons hâte de découvrir les idées et les travaux que votre équipe apportera.",
      "Voici le code d'accès du responsable. Conservez-le précieusement : il ouvre l'espace de votre équipe et n'est pas réaffiché sur une page publique.",
    ],
    details: [{ label: "Code d'accès du responsable", value: input.accessCode }],
    action: { label: "Ouvrir mon espace équipe", href: space },
    closing: "À bientôt,",
  });
}

export function memberRegistrationMail(input: {
  locale: Locale;
  teamName: string;
  leaderName: string;
  firstName?: string | null;
}): MailBody {
  const program = `${origin}/${input.locale}/programme`;
  if (input.locale === "en") {
    return renderMail({
      locale: "en",
      spotlight: true,
      preheader: `You are registered with the team ${input.teamName}.`,
      heading: greeting("en", input.firstName),
      paragraphs: [
        `You are confirmed as a member of the team ${input.teamName}.`,
        `Your team leader is ${input.leaderName}. The access code stays with the team leader.`,
        "You can follow the program and the next steps on the website.",
      ],
      action: { label: "Explore the program", href: program },
      closing: "See you soon,",
    });
  }

  return renderMail({
    locale: "fr",
    spotlight: true,
    preheader: `Votre place dans l'équipe ${input.teamName} est confirmée.`,
    heading: greeting("fr", input.firstName),
    paragraphs: [
      `Votre inscription comme membre de l'équipe ${input.teamName} est confirmée.`,
      `Le responsable de l'équipe est ${input.leaderName}. Le code d'accès reste auprès du responsable.`,
      "Vous pouvez suivre le programme et les prochaines étapes sur le site.",
    ],
    action: { label: "Découvrir le programme", href: program },
    closing: "À bientôt,",
  });
}

export function newsletterConfirmMail(input: { locale: Locale; unsubscribeUrl: string }): MailBody {
  const home = `${origin}/${input.locale}`;
  if (input.locale === "en") {
    return renderMail({
      locale: "en",
      serif: true,
      spotlight: true,
      unsubscribeUrl: input.unsubscribeUrl,
      preheader: "Your subscription is confirmed. You will receive news about the program.",
      heading: greeting("en"),
      paragraphs: [
        "Thank you for subscribing to the Cardano Impact DR Congo newsletter.",
        "You will now receive updates on the program: progress, activities, research and published results.",
      ],
      action: { label: "Visit the website", href: home },
      closing: "See you soon,",
    });
  }

  return renderMail({
    locale: "fr",
    serif: true,
    spotlight: true,
    unsubscribeUrl: input.unsubscribeUrl,
    preheader: "Votre inscription est confirmée. Vous recevrez les nouvelles du programme.",
    heading: greeting("fr"),
    paragraphs: [
      "Merci pour votre inscription à la lettre d'information de Cardano Impact DR Congo.",
      "Vous recevrez désormais des nouvelles du programme : avancées, activités, recherches et résultats publiés.",
    ],
    action: { label: "Visiter le site", href: home },
    closing: "À bientôt,",
  });
}

export function campaignMail(input: {
  locale: Locale;
  subject: string;
  body: string;
  publicPath: string | null;
  kind?: "campaign" | "publication";
  firstName?: string | null;
  /** Résultats : le bouton ouvre directement ce Google Sheet. */
  sheetUrl?: string | null;
}): MailBody {
  const parsed = splitCta(input.body);
  const isPublication = input.kind === "publication";
  // Campagne libre : bouton seulement si un libellé a été fourni (lien derrière le bouton).
  // Notification de publication : libellés par défaut selon la page.
  const action = input.sheetUrl
    ? { label: input.locale === "en" ? "View the results" : "Voir les résultats", href: input.sheetUrl }
    : actionFor(input.locale, input.publicPath, parsed.label, isPublication);
  const lead = isPublication ? publicationLead(input.locale, input.publicPath) : "";
  const rich = isRichText(parsed.message);
  const richHtml = rich ? sanitizeRichText(parsed.message) : undefined;
  const paragraphs = rich
    ? lead
      ? [lead]
      : []
    : parsed.message
        .split(/\n{2,}/)
        .map((part) => part.trim())
        .filter((part) => part.length > 0);
  if (!rich && lead) {
    paragraphs.unshift(lead);
  }

  return renderMail({
    locale: input.locale,
    preheader: input.subject,
    heading: greeting(input.locale, input.firstName),
    paragraphs,
    richHtml,
    action,
    serif: true,
    spotlight: true,
    closing: input.locale === "en" ? "See you soon," : "À bientôt,",
  });
}

export function registrationSubject(locale: Locale, teamName: string): string {
  return locale === "en" ? `Your team ${teamName} is registered` : `Votre équipe ${teamName} est enregistrée`;
}

export function newsletterSubject(locale: Locale): string {
  return locale === "en" ? "Your subscription is confirmed" : "Votre inscription est confirmée";
}

export function audienceOf(person: MailRecipient): MailRecipient["audience"] {
  return person.audience;
}

function publicationLead(locale: Locale, publicPath: string | null): string {
  const english = locale === "en";
  const site = "Cardano Impact DR Congo";
  if (publicPath?.includes("/activites")) {
    return english
      ? `A new activity has been published on the ${site} website.`
      : `Une nouvelle activité a été publiée sur le site ${site}.`;
  }
  if (publicPath?.includes("/resultats")) {
    return english
      ? `The competition results have been published on the ${site} website.`
      : `Les résultats du concours ont été publiés sur le site ${site}.`;
  }
  if (publicPath?.includes("/annonces")) {
    return english
      ? `A new announcement has been published on the ${site} website.`
      : `Une nouvelle annonce a été publiée sur le site ${site}.`;
  }

  return english
    ? `A new update has been published on the ${site} website.`
    : `Une nouvelle information a été publiée sur le site ${site}.`;
}

function actionFor(
  locale: Locale,
  publicPath: string | null,
  customLabel: string | null,
  allowDefaultLabel: boolean,
): { label: string; href: string } | null {
  if (!publicPath) {
    return null;
  }

  const href = `${origin}${publicPath}`;
  if (customLabel) {
    return { label: customLabel, href };
  }
  if (!allowDefaultLabel) {
    return null;
  }
  if (publicPath.includes("/annonces")) {
    return { label: locale === "en" ? "Read the announcement" : "Lire l'annonce", href };
  }
  if (publicPath.includes("/activites")) {
    return { label: locale === "en" ? "Read the activity" : "Lire l'activité", href };
  }
  if (publicPath.includes("/resultats")) {
    return { label: locale === "en" ? "View the results" : "Consulter les résultats", href };
  }

  return { label: locale === "en" ? "Open this page" : "Ouvrir cette page", href };
}

function splitCta(body: string): { message: string; label: string | null } {
  const match = /\n\[\[cta:([^\]\n]{1,80})\]\]\s*$/.exec(body);
  if (!match) {
    return { message: body, label: null };
  }

  return { message: body.slice(0, match.index).trimEnd(), label: match[1].trim() };
}
