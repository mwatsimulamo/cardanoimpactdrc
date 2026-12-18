import "server-only";

import { canonicalOrigin } from "@/lib/metadata";
import type { Locale } from "@/lib/locales";
import { getWhatsappInvitationUrl, organizerEmail, organizerXUrl } from "@/lib/public-contact";
import { extractMailImages, plainExcerpt, styleMailRichHtml } from "@/lib/rich-text";

export const mailLogoUrl = `${canonicalOrigin}/brand/logo.png`;

export type MailAttachment = {
  filename: string;
  content: string;
  content_id: string;
  content_type: string;
};

export type MailBody = {
  text: string;
  html: string;
  unsubscribeUrl?: string;
  attachments?: readonly MailAttachment[];
};

export type MailContent = {
  locale: Locale;
  preheader: string;
  heading: string;
  paragraphs: readonly string[];
  /** Corps HTML déjà assaini (communiqué avec liens et images). */
  richHtml?: string;
  notes?: readonly string[];
  details?: readonly { label: string; value: string }[];
  action?: { label: string; href: string } | null;
  extraLinks?: readonly { label: string; href: string }[];
  unsubscribeUrl?: string;
  closing?: string;
  serif?: boolean;
  /** Affiche le logo en tête seulement si true. Par défaut : non (D-41). */
  headerLogo?: boolean;
  /** Mise en page plus aérée et lisible. */
  spotlight?: boolean;
  organization?: string;
  unsubscribeLead?: string;
};

const SIGNATURE_WIDTH = 48;
const SIGNATURE_HEIGHT = 59;
const SANS = "Arial,Helvetica,sans-serif";
const SERIF = "Georgia,Times New Roman,Times,serif";
const BLUE = "#0033AD";
const INK = "#0b1b3a";
const MUTED = "#5c6b82";
const CANVAS = "#0f172a";

export function renderMail(content: MailContent): MailBody {
  const voice = content.locale === "en" ? englishVoice : frenchVoice;
  const action = content.action && safeHref(content.action.href) ? content.action : null;
  const extraLinks = (content.extraLinks ?? []).filter((link) => safeHref(link.href));
  const unsubscribeUrl = content.unsubscribeUrl && safeHref(content.unsubscribeUrl) ? content.unsubscribeUrl : undefined;
  const extracted = content.richHtml ? extractMailImages(content.richHtml) : { html: "", images: [] };
  const text = plainText(
    content.richHtml
      ? { ...content, paragraphs: [...content.paragraphs, plainExcerpt(content.richHtml, 8000)] }
      : content,
    voice,
    action,
    extraLinks,
    unsubscribeUrl,
  );
  const html = htmlDocument(content, voice, action, extraLinks, unsubscribeUrl, extracted.html);
  const attachments = extracted.images.map((image) => ({
    filename: image.filename,
    content: image.base64,
    content_id: image.cid,
    content_type: image.mime,
  }));
  return { text, html, unsubscribeUrl, attachments: attachments.length > 0 ? attachments : undefined };
}

const frenchVoice = {
  team: "Cardano Impact DR Congo Team",
  unsubscribeLead: "Vous pouvez vous désinscrire à tout moment :",
  unsubscribeLabel: "Se désinscrire",
  followX: "Suivez-nous sur X",
  joinWhatsapp: "Rejoindre notre groupe WhatsApp",
  writeUs: "Nous écrire",
};

const englishVoice = {
  team: "Cardano Impact DR Congo Team",
  unsubscribeLead: "You can unsubscribe at any time:",
  unsubscribeLabel: "Unsubscribe",
  followX: "Follow us on X",
  joinWhatsapp: "Join our WhatsApp Group",
  writeUs: "Email us",
};

function plainText(
  content: MailContent,
  voice: typeof frenchVoice,
  action: { label: string; href: string } | null,
  extraLinks: readonly { label: string; href: string }[],
  unsubscribeUrl: string | undefined,
): string {
  const lines = [content.heading, ""];
  for (const paragraph of content.paragraphs) {
    lines.push(paragraph, "");
  }
  for (const detail of content.details ?? []) {
    lines.push(`${detail.label} : ${detail.value}`);
  }
  if ((content.details ?? []).length > 0) {
    lines.push("");
  }
  for (const note of content.notes ?? []) {
    lines.push(note, "");
  }
  if (action) {
    lines.push(`${action.label} : ${action.href}`, "");
  }
  if (content.closing) {
    lines.push(content.closing, "");
  }
  for (const link of extraLinks) {
    lines.push(`${link.label} : ${link.href}`);
  }
  if (extraLinks.length > 0) {
    lines.push("");
  }
  lines.push(voice.team);
  if (content.organization) {
    lines.push(content.organization);
  }
  lines.push(canonicalOrigin, "");
  if (unsubscribeUrl) {
    lines.push(`${content.unsubscribeLead ?? voice.unsubscribeLead} ${voice.unsubscribeLabel}`, unsubscribeUrl, "");
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}

function htmlDocument(
  content: MailContent,
  voice: typeof frenchVoice,
  action: { label: string; href: string } | null,
  extraLinks: readonly { label: string; href: string }[],
  unsubscribeUrl: string | undefined,
  richHtml = "",
): string {
  const font = content.serif ? SERIF : SANS;
  const spotlight = content.spotlight === true;
  const bodySize = spotlight ? "17px" : "16px";
  const headingSize = spotlight ? "26px" : "22px";
  const padX = spotlight ? "40px" : "32px";
  const paragraphHtml = content.paragraphs
    .map(
      (paragraph) =>
        `<p style="margin:0 0 18px;font-family:${font};font-size:${bodySize};line-height:1.75;color:${INK};text-align:justify;">${richText(paragraph)}</p>`,
    )
    .join("");
  const paragraphs =
    richHtml.trim().length > 0 ? `${paragraphHtml}${styleMailRichHtml(richHtml, font)}` : paragraphHtml;
  const notes = (content.notes ?? [])
    .map(
      (note) =>
        `<p style="margin:0 0 12px;font-family:${font};font-size:15px;line-height:1.6;color:${MUTED};">${richText(note)}</p>`,
    )
    .join("");
  const details = (content.details ?? [])
    .map(
      (detail) =>
        `<p style="margin:0 0 6px;font-family:${SANS};font-size:13px;line-height:1.4;color:${MUTED};letter-spacing:0.02em;">${escapeHtml(detail.label)}</p><p style="margin:0;font-family:Consolas,Courier New,monospace;font-size:22px;line-height:1.35;font-weight:bold;letter-spacing:0.1em;color:${INK};">${escapeHtml(detail.value)}</p>`,
    )
    .join("");
  const detailBlock =
    details.length > 0
      ? `<tr><td style="padding:8px ${padX} 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f1f5f9;border-radius:8px;"><tr><td style="padding:20px 22px;">${details}</td></tr></table></td></tr>`
      : "";
  const noteBlock = notes.length > 0 ? `<tr><td style="padding:4px ${padX} 0;">${notes}</td></tr>` : "";
  // Le lien n'apparaît que derrière le bouton (libellé). L'URL brute reste
  // uniquement dans la version texte, pour les clients sans HTML.
  const actionBlock = action
    ? `<tr><td style="padding:20px ${padX} 0;">${button(action.label, action.href, font)}</td></tr>`
    : "";
  const closingBlock = content.closing
    ? `<tr><td style="padding:28px ${padX} 0;"><p style="margin:0;font-family:${font};font-size:${bodySize};line-height:1.7;color:${INK};">${richText(content.closing)}</p></td></tr>`
    : "";
  const extraBlock =
    extraLinks.length > 0
      ? `<tr><td style="padding:16px ${padX} 0;">${extraLinks
          .map(
            (link) =>
              `<p style="margin:0 0 8px;font-family:${font};font-size:14px;line-height:1.5;"><a href="${escapeHtml(link.href)}" style="color:${BLUE};">${escapeHtml(link.label)}</a></p>`,
          )
          .join("")}</td></tr>`
      : "";
  const headerLogo =
    content.headerLogo === true
      ? `<tr><td style="padding:28px ${padX} 0;">
<img src="${mailLogoUrl}" width="72" height="88" alt="" style="display:block;border:0;outline:none;text-decoration:none;width:72px;height:88px;">
</td></tr>`
      : "";

  return `<!DOCTYPE html>
<html lang="${content.locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(content.heading)}</title>
</head>
<body style="margin:0;padding:0;background:${CANVAS};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(content.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:${CANVAS};">
<tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:4px;overflow:hidden;">
<tr><td style="padding:0;font-size:0;line-height:0;background:${BLUE};height:6px;line-height:6px;">&nbsp;</td></tr>
${headerLogo}
<tr><td style="padding:${spotlight ? "40px" : "32px"} ${padX} 0;">
<p style="margin:0 0 ${spotlight ? "20px" : "16px"};font-family:${font};font-size:${headingSize};line-height:1.35;font-weight:bold;color:${INK};">${escapeHtml(content.heading)}</p>
${paragraphs}
</td></tr>
${detailBlock}
${noteBlock}
${actionBlock}
${closingBlock}
${extraBlock}
<tr><td style="padding:36px ${padX} 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid #e2e8f0;font-size:0;line-height:0;height:1px;">&nbsp;</td></tr></table>
</td></tr>
${footerBlock(content, voice, unsubscribeUrl, font)}
</table>
</td></tr>
</table>
</body>
</html>`;
}

function footerBlock(
  content: MailContent,
  voice: typeof frenchVoice,
  unsubscribeUrl: string | undefined,
  font: string,
): string {
  const organization = content.organization
    ? `<p style="margin:4px 0 0;font-family:${font};font-size:13px;line-height:1.4;color:#94a3b8;">${escapeHtml(content.organization)}</p>`
    : "";
  const whatsapp = getWhatsappInvitationUrl();
  const channels = [
    `<a href="${escapeHtml(organizerXUrl)}" style="color:#cbd5e1;text-decoration:none;">${escapeHtml(voice.followX)}</a>`,
    whatsapp
      ? `<a href="${escapeHtml(whatsapp)}" style="color:#cbd5e1;text-decoration:none;">${escapeHtml(voice.joinWhatsapp)}</a>`
      : null,
    `<a href="mailto:${escapeHtml(organizerEmail)}" style="color:#cbd5e1;text-decoration:none;">${escapeHtml(voice.writeUs)}</a>`,
  ]
    .filter((item): item is string => Boolean(item))
    .join(`<span style="color:#64748b;"> · </span>`);

  const unsubscribeLead = content.unsubscribeLead ?? voice.unsubscribeLead;
  const unsubscribe = unsubscribeUrl
    ? `<p style="margin:16px 0 0;font-family:${font};font-size:12px;line-height:1.5;color:#94a3b8;">${escapeHtml(unsubscribeLead)} <a href="${escapeHtml(unsubscribeUrl)}" style="color:#e2e8f0;font-weight:bold;text-decoration:underline;">${escapeHtml(voice.unsubscribeLabel)}</a></p>`
    : "";

  return `<tr><td style="padding:0;background:${INK};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td style="padding:28px 36px 12px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle" style="padding:0 14px 0 0;"><img src="${mailLogoUrl}" width="${SIGNATURE_WIDTH}" height="${SIGNATURE_HEIGHT}" alt="" style="display:block;border:0;outline:none;text-decoration:none;width:${SIGNATURE_WIDTH}px;height:${SIGNATURE_HEIGHT}px;"></td>
<td valign="middle">
<p style="margin:0;font-family:${font};font-size:15px;line-height:1.4;font-weight:bold;color:#ffffff;">${escapeHtml(voice.team)}</p>
${organization}
<p style="margin:6px 0 0;font-family:${font};font-size:13px;line-height:1.5;"><a href="${canonicalOrigin}" style="color:#93c5fd;text-decoration:underline;">${canonicalOrigin.replace(/^https:\/\//, "")}</a></p>
</td></tr></table>
</td></tr>
<tr><td style="padding:8px 36px 28px;">
<p style="margin:0;font-family:${font};font-size:12px;line-height:1.6;color:#94a3b8;">${channels}</p>
${unsubscribe}
</td></tr>
</table>
</td></tr>`;
}

function button(label: string, href: string, font: string): string {
  const safe = escapeHtml(href);
  const text = escapeHtml(label);
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr><td align="center" bgcolor="${BLUE}" style="background:${BLUE};border-radius:6px;">
<a href="${safe}" style="display:inline-block;padding:14px 28px;font-family:${font};font-size:16px;line-height:1.2;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:6px;"><span style="color:#ffffff;">${text}</span></a>
</td></tr>
</table>`;
}

function richText(value: string): string {
  return escapeHtml(value).replace(/\n/g, "<br>");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function safeHref(value: string): boolean {
  return (
    /^https:\/\/www\.cardanoimpactdrc\.org(\/|$)/.test(value) ||
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(value) ||
    // Résultats : bouton vers le Google Sheet publié.
    /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+(\/|$)/.test(value)
  );
}
