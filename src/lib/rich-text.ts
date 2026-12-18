const ALLOWED = new Set([
  "p",
  "br",
  "strong",
  "em",
  "u",
  "h1",
  "h2",
  "h3",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "img",
  "hr",
]);
const RENAME: Record<string, string> = { b: "strong", i: "em", div: "p" };
const ALIGNABLE = new Set(["p", "h1", "h2", "h3", "blockquote", "li"]);
const IMAGE_SRC =
  /^data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;

import { IMAGE_MAX_BYTES, IMAGE_MAX_MB } from "@/lib/upload-limits";

/** Taille maximale d'une image inline collée ou insérée. */
export const INLINE_IMAGE_MAX_BYTES = IMAGE_MAX_BYTES;
export const INLINE_IMAGE_MAX_MB = IMAGE_MAX_MB;

/**
 * Limite du HTML riche enregistré (images data URL comprises).
 * Une image de 8 Mo devient ~10,7 Mo de caractères en base64 :
 * la limite couvre deux images à la taille max, plus le texte.
 */
export const RICH_TEXT_MAX_CHARS = Math.ceil(INLINE_IMAGE_MAX_BYTES * (4 / 3) * 2) + 250_000;

export function sanitizeRichText(value: string): string {
  return value.replace(/<!--[\s\S]*?-->/g, "").replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (match, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();
    if (/script|style|iframe/i.test(tag)) {
      return "";
    }

    const name = RENAME[tag] ?? tag;
    if (!ALLOWED.has(name)) {
      return "";
    }

    if (name === "br") {
      return "<br>";
    }

    if (name === "hr") {
      return match.startsWith("</") ? "" : "<hr>";
    }

    if (match.startsWith("</")) {
      return `</${name}>`;
    }

    if (name === "a") {
      const href = /\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(rawAttrs);
      const target = href?.[1] ?? href?.[2] ?? "";
      if (!isSafeArticleHref(target)) {
        return "";
      }

      return `<a href="${escapeAttr(target)}">`;
    }

    if (name === "img") {
      const srcMatch = /\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(rawAttrs);
      const altMatch = /\salt\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(rawAttrs);
      const src = (srcMatch?.[1] ?? srcMatch?.[2] ?? "").replace(/\s+/g, "");
      const alt = altMatch?.[1] ?? altMatch?.[2] ?? "";
      if (!IMAGE_SRC.test(src)) {
        return "";
      }

      return `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}">`;
    }

    const align = ALIGNABLE.has(name) ? readAlign(rawAttrs) : "";
    return align ? `<${name} style="text-align: ${align}">` : `<${name}>`;
  });
}

export function isRichText(value: string): boolean {
  return /<\/?(p|br|strong|em|u|h1|h2|h3|ul|ol|li|blockquote|a|img|hr|b|i|div)\b/i.test(value);
}

export type MailInlineImage = {
  cid: string;
  filename: string;
  mime: string;
  base64: string;
};

/** Remplace les images data URL par des CID, utilisables en pièce jointe de courriel. */
export function extractMailImages(html: string): { html: string; images: MailInlineImage[] } {
  const images: MailInlineImage[] = [];
  const next = html.replace(/<img\b([^>]*?)\ssrc="(data:image\/(jpeg|jpg|png|webp|gif);base64,([^"]+))"/gi, (
    _full,
    attrs: string,
    _src: string,
    kind: string,
    data: string,
  ) => {
    const mimeKind = kind.toLowerCase() === "jpg" ? "jpeg" : kind.toLowerCase();
    const index = images.length;
    const cid = `img${index}@cardanoimpactdrc.org`;
    images.push({
      cid,
      filename: `image-${index + 1}.${mimeKind === "jpeg" ? "jpg" : mimeKind}`,
      mime: `image/${mimeKind}`,
      base64: data.replace(/\s+/g, ""),
    });
    return `<img${attrs} src="cid:${cid}"`;
  });
  return { html: next, images };
}

/** HTML de communiqué prêt pour un client de courriel (justifié, liens visibles). */
export function styleMailRichHtml(html: string, font: string): string {
  const ink = "#0b1b3a";
  const blue = "#0033AD";
  return html
    .replace(/<p(?:\s[^>]*)?>/gi, (tag) => {
      const align = /text-align:\s*left/i.test(tag) ? "left" : "justify";
      return `<p style="margin:0 0 18px;font-family:${font};font-size:17px;line-height:1.75;color:${ink};text-align:${align};">`;
    })
    .replace(/<h1(?:\s[^>]*)?>/gi, `<h1 style="margin:0 0 14px;font-family:${font};font-size:22px;line-height:1.35;font-weight:bold;color:${ink};">`)
    .replace(/<h2(?:\s[^>]*)?>/gi, `<h2 style="margin:18px 0 10px;font-family:${font};font-size:19px;line-height:1.35;font-weight:bold;color:${ink};">`)
    .replace(/<h3(?:\s[^>]*)?>/gi, `<h3 style="margin:16px 0 8px;font-family:${font};font-size:17px;line-height:1.35;font-weight:bold;color:${ink};">`)
    .replace(/<li(?:\s[^>]*)?>/gi, `<li style="margin:0 0 8px;font-family:${font};font-size:17px;line-height:1.65;color:${ink};">`)
    .replace(/<blockquote(?:\s[^>]*)?>/gi, `<blockquote style="margin:0 0 18px;padding:0 0 0 14px;border-left:3px solid ${blue};font-family:${font};font-size:17px;line-height:1.7;color:${ink};">`)
    .replace(/<a href="([^"]+)"(?:\s[^>]*)?>/gi, `<a href="$1" style="color:${blue};text-decoration:underline;">`)
    .replace(
      /<img([^>]*?)src="([^"]+)"([^>]*)>/gi,
      `<img$1src="$2"$3 style="display:block;max-width:100%;height:auto;margin:16px auto;border:0;outline:none;">`,
    )
    .replace(/<hr\s*\/?>/gi, `<hr style="border:0;border-top:1px solid #d7deea;margin:22px 0;">`);
}

export function plainExcerpt(value: string, max = 220): string {
  const plain = sanitizeRichText(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= max) {
    return plain;
  }

  return `${plain.slice(0, max - 1).trimEnd()}…`;
}

/** Première image inline du texte riche (data URL), pour les cartes en vue fermée. */
export function firstRichImage(value: string): string | null {
  const html = sanitizeRichText(value);
  const match = /<img\b[^>]*\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(html);
  const src = (match?.[1] ?? match?.[2] ?? "").replace(/\s+/g, "").trim();
  if (src.length === 0) {
    return null;
  }

  return IMAGE_SRC.test(src) ? src : null;
}

/** Vignette : image de couverture dédiée, sinon première image du texte riche. */
export function cardCoverImage(coverSrc: string | null | undefined, richText: string): string | null {
  const cover = coverSrc?.trim() ?? "";
  if (cover.length > 0) {
    return cover;
  }

  return firstRichImage(richText);
}

/**
 * Sépare la première image du corps pour l'afficher en hero sans la doubler
 * dans le texte (annonces / activités à l'ouverture).
 */
export function splitRichHero(value: string): { heroSrc: string | null; body: string } {
  const html = sanitizeRichText(value);
  const match = /<img\b[^>]*\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)')[^>]*>/i.exec(html);
  if (!match) {
    return { heroSrc: null, body: value };
  }

  const src = (match[1] ?? match[2] ?? "").replace(/\s+/g, "").trim();
  if (!IMAGE_SRC.test(src)) {
    return { heroSrc: null, body: value };
  }

  const body = html.replace(match[0], "").replace(/^(?:<p>\s*<\/p>\s*)+/i, "").trim();
  return { heroSrc: src, body };
}

function readAlign(attrs: string): "left" | "justify" | "" {
  const style = /text-align\s*:\s*(left|justify)/i.exec(attrs);
  const attr = /\salign\s*=\s*["']?(left|justify)/i.exec(attrs);
  const value = (style?.[1] ?? attr?.[1] ?? "").toLowerCase();
  return value === "left" || value === "justify" ? value : "";
}

function isSafeArticleHref(value: string): boolean {
  return /^https:\/\/[^\s"]+$/i.test(value) || /^\/(fr|en)(\/[a-z0-9-]+)*$/.test(value);
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "");
}

/** Retire toutes les images d'un texte riche (résultats : texte seul, sans image). */
export function stripRichImages(value: string): string {
  return value
    .replace(/<figure\b[^>]*>\s*(<img\b[^>]*>\s*)+(<figcaption\b[^>]*>[\s\S]*?<\/figcaption>\s*)?<\/figure>/gi, "")
    .replace(/<img\b[^>]*>/gi, "");
}
