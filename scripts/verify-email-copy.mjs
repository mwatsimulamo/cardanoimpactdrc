import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const root = new URL("..", import.meta.url);
const dir = mkdtempSync(join(tmpdir(), "cipot-mail-"));

function compile(relativePath, rewrite) {
  const source = rewrite(readFileSync(new URL(relativePath, root), "utf8").replace(/\r\n/g, "\n"));
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const file = join(dir, relativePath.split("/").pop().replace(/\.ts$/, ".mjs"));
  writeFileSync(file, compiled);
  return file;
}

compile(
  "src/lib/public-contact.ts",
  (source) => source,
);

compile("src/lib/email/template.ts", (source) =>
  source
    .replace('import "server-only";\n', "")
    .replace('import { canonicalOrigin } from "@/lib/metadata";\n', 'const canonicalOrigin = "https://www.cardanoimpactdrc.org";\n')
    .replace('import type { Locale } from "@/lib/locales";\n', "")
    .replace(
      'import { getWhatsappInvitationUrl, organizerEmail, organizerXUrl } from "@/lib/public-contact";\n',
      'import { getWhatsappInvitationUrl, organizerEmail, organizerXUrl } from "./public-contact.mjs";\n',
    ),
);

const copyFile = compile("src/lib/email/copy.ts", (source) =>
  source
    .replace('import "server-only";\n', "")
    .replace('import { canonicalOrigin } from "@/lib/metadata";\n', 'const canonicalOrigin = "https://www.cardanoimpactdrc.org";\n')
    .replace('import type { Locale } from "@/lib/locales";\n', "")
    .replace('import type { MailRecipient } from "@/lib/email/rules";\n', "")
    .replace('import { renderMail, type MailBody } from "@/lib/email/template";\n', 'import { renderMail } from "./template.mjs";\n'),
);

const copy = await import(pathToFileURL(copyFile).href);

const leader = copy.leaderRegistrationMail({ locale: "fr", teamName: "Umoja", accessCode: "UM123456", firstName: "Olivier" });
const leaderEn = copy.leaderRegistrationMail({ locale: "en", teamName: "Umoja", accessCode: "UM123456", firstName: "Olivier" });
const member = copy.memberRegistrationMail({ locale: "fr", teamName: "Umoja", leaderName: "Amina K.", firstName: "Grace" });
const memberEn = copy.memberRegistrationMail({ locale: "en", teamName: "Umoja", leaderName: "Amina K.", firstName: "Grace" });
const news = copy.newsletterConfirmMail({
  locale: "fr",
  unsubscribeUrl: "http://localhost:3000/fr/desinscription?token=abc",
});
const newsEn = copy.newsletterConfirmMail({
  locale: "en",
  unsubscribeUrl: "https://www.cardanoimpactdrc.org/en/desinscription?token=abc",
});
const announcement = copy.campaignMail({
  locale: "fr",
  subject: "Ouverture",
  body: "Le texte de l'annonce.\n\nDeuxième paragraphe.",
  publicPath: "/fr/annonces/ouverture",
  kind: "publication",
});
const activity = copy.campaignMail({
  locale: "en",
  subject: "Workshop",
  body: "The activity text.",
  publicPath: "/en/activites/atelier",
  kind: "publication",
});
const results = copy.campaignMail({
  locale: "fr",
  subject: "Résultats",
  body: "Le résultat publié.",
  publicPath: "/fr/resultats",
  kind: "publication",
});
const plainCampaign = copy.campaignMail({
  locale: "fr",
  subject: "Note",
  body: "Message sans page.",
  publicPath: null,
});

for (const mail of [leader, leaderEn, member, memberEn, news, newsEn, announcement, activity, results, plainCampaign]) {
  assert.match(mail.html, /<!DOCTYPE html>/);
  assert.match(mail.html, /#0033AD/);
  assert.match(mail.html, /https:\/\/www\.cardanoimpactdrc\.org\/brand\/logo\.png/);
  assert.match(mail.html, /Cardano Impact DR Congo Team/);
  assert.match(mail.html, /cardanoimpactdrc\.org/);
  assert.match(mail.html, /#0f172a/);
  assert.match(mail.html, /Suivez-nous sur X|Follow us on X/);
  assert.ok(mail.text.length > 40);
  assert.equal(mail.html.includes("<script"), false);
}

assert.match(leader.html, /Salut Olivier,/);
assert.match(leader.html, /Ouvrir mon espace équipe/);
assert.match(leader.html, /https:\/\/www\.cardanoimpactdrc\.org\/fr\/equipe/);
assert.match(leader.text, /UM123456/);
assert.match(leader.html, /UM123456/);
assert.match(leaderEn.html, /Hello Olivier,/);
assert.match(leaderEn.html, /Open your team space/);
assert.match(member.html, /Salut Grace,/);
assert.match(member.html, /Découvrir le programme/);
assert.match(memberEn.html, /Hello Grace,/);
assert.match(memberEn.html, /Explore the program/);
assert.equal(member.html.includes("UM123456"), false);
assert.equal(copy.greeting("fr", "Olivier"), "Salut Olivier,");
assert.equal(copy.greeting("fr", null), "Salut,");
assert.equal(copy.greeting("en", "Amina"), "Hello Amina,");
assert.equal(copy.cleanMailFirstName("Jean-Pierre Durand"), "Jean-Pierre");

assert.match(news.html, /Visiter le site/);
assert.match(news.html, /Georgia/);
assert.match(news.html, /lettre d'information de Cardano Impact DR Congo/);
assert.match(news.html, /Se désinscrire/);
assert.match(news.html, /http:\/\/localhost:3000\/fr\/desinscription\?token=abc/);
assert.equal(news.unsubscribeUrl, "http://localhost:3000/fr/desinscription?token=abc");
assert.match(newsEn.html, /Visit the website/);

assert.match(announcement.html, /Salut,/); // no firstName in this unit call
assert.match(
  copy.campaignMail({
    locale: "fr",
    subject: "Ouverture",
    body: "Note",
    publicPath: "/fr/annonces/ouverture",
    kind: "publication",
    firstName: "Amina",
  }).html,
  /Salut Amina,/,
);
assert.match(announcement.html, /Une nouvelle annonce a été publiée sur le site Cardano Impact DR Congo/);
assert.match(announcement.html, /Lire l'annonce/);
assert.match(announcement.html, /\/fr\/annonces\/ouverture/);
assert.match(announcement.html, /À bientôt,/);
assert.equal(announcement.html.includes("Lire cette page en anglais"), false);

assert.match(activity.html, /A new activity has been published on the Cardano Impact DR Congo website/);
assert.match(activity.html, /Read the activity/);
assert.match(results.html, /Les résultats du concours ont été publiés sur le site Cardano Impact DR Congo/);
assert.match(results.html, /Consulter les résultats/);

assert.match(announcement.html, /Si le bouton ne s&#39;affiche pas|Si le bouton ne s'affiche pas/);
assert.match(leaderEn.text, /Cardano Impact DR Congo Team/);

const marked = copy.campaignMail({
  locale: "fr",
  subject: "Rappel",
  body: "Le message.\n[[cta:Ouvrir le calendrier]]",
  publicPath: "/fr/calendrier",
  kind: "campaign",
});
assert.match(marked.html, /Ouvrir le calendrier/);
assert.match(marked.html, /\/fr\/calendrier/);
assert.equal(marked.text.includes("[[cta:"), false);

assert.equal(copy.newsletterSubject("en"), "Your subscription is confirmed");
assert.equal(copy.newsletterSubject("fr"), "Votre inscription est confirmée");

const hostile = copy.campaignMail({
  locale: "fr",
  subject: "<script>",
  body: "<b>bonjour</b>",
  publicPath: "/fr/annonces/test",
  kind: "publication",
});
assert.equal(hostile.html.includes("<script>"), false);
assert.match(hostile.html, /&lt;b&gt;bonjour&lt;\/b&gt;/);

rmSync(dir, { recursive: true, force: true });
console.log("email copy: ok");
