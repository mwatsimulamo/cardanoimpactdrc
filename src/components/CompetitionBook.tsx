import Link from "next/link";
import { Suspense } from "react";
import { ArticleBody } from "@/components/ArticleBody";
import { justifiedText, secondaryLink, sectionTitle, textLink } from "@/components/classes";
import { ForumArticleTemplateBanner } from "@/components/ForumArticleTemplateBanner";
import { ForumGuideVideoDock } from "@/components/ForumGuideVideoDock";
import { MenuBook, SectionHeading } from "@/components/MenuBook";
import { guideSectionLinks, ParticipantGuide } from "@/components/ParticipantGuide";
import { ForumArticleButton, placeAppearance, PublicTeamsBoard, ResultsWorkbookButton, type PublicTeamRank } from "@/components/PublicTeamsBoard";
import { getDictionary } from "@/content/get-dictionary";
import type { Dictionary } from "@/content/types";
import { localePath, type Locale } from "@/lib/locales";
import { readSubmittedPublicTeams } from "@/lib/participating-teams";
import { readPublishedResult } from "@/lib/published-records";

const nextSection = "mt-20 pt-4 md:mt-24";
const bookProse = "w-full text-[1.0625rem] leading-[1.75] text-[#1b2430] md:text-justify md:hyphens-auto";
const bookHeading = `${sectionTitle} scroll-mt-28 text-left text-[#1b2430]`;
const softCard = "rounded-xl border border-[#c5d0e0] bg-[#f7f9fc]";

async function LivePublicTeams({
  copy,
  newTabLabel,
}: {
  copy: Dictionary["participatingTeams"];
  newTabLabel: string;
}) {
  const [result, published] = await Promise.all([readSubmittedPublicTeams(), readPublishedResult()]);
  const ranks: PublicTeamRank[] = published
    ? published.places.map((place) => ({ teamId: place.teamId, place: place.place }))
    : [];

  if (result.status === "error") {
    return <PublicTeamsBoard teams={[]} copy={copy} newTabLabel={newTabLabel} status="error" />;
  }

  return <PublicTeamsBoard teams={result.teams} copy={copy} newTabLabel={newTabLabel} ranks={ranks} />;
}

export function CompetitionBook({ locale }: { locale: Locale }) {
  const dictionary = getDictionary(locale);
  const concoursHref = localePath(locale, "concours");
  const teamsHref = localePath(locale, "equipes");
  const evaluationsHref = localePath(locale, "evaluations");
  const resultsHref = localePath(locale, "resultats");
  const copy = dictionary.participatingTeams;

  const guide = dictionary.guide;

  return (
    <>
    <MenuBook
      label={guide.contents}
      items={[
        {
          id: "nav-concours",
          href: concoursHref,
          label: dictionary.nav.competition,
          scrollId: "guide-overview",
        },
        ...guideSectionLinks(dictionary).map((item) => ({
          ...item,
          href: `${concoursHref}#${item.id}`,
          nested: true,
        })),
        { id: "section-evaluations", href: evaluationsHref, label: dictionary.nav.evaluation },
        { id: "section-equipes", href: teamsHref, label: dictionary.nav.participatingTeams },
        {
          id: "section-leader",
          href: `${teamsHref}#section-leader`,
          label: dictionary.workspace.accessTitle,
          nested: true,
        },
        { id: "section-resultats", href: resultsHref, label: dictionary.nav.results },
      ]}
    >
      <section aria-labelledby="guide-overview">
        <ParticipantGuide locale={locale} dictionary={dictionary} />
      </section>

      <section className={nextSection} aria-labelledby="section-evaluations">
        <SectionHeading id="section-evaluations" href={evaluationsHref} title={dictionary.evaluation.title} />
        <aside className={`mt-8 ${softCard} px-5 py-6 md:px-8 md:py-8`}>
          <p className="text-[1.125rem] font-semibold leading-[1.55] text-[#1b2430] md:text-justify">
            {dictionary.evaluation.lede}
          </p>
          <ul className="mt-6 space-y-3.5">
            {[
              dictionary.phases.jury.body,
              dictionary.evaluation.criteriaIntro,
              dictionary.evaluation.unpublished,
            ].map((item) => (
              <li key={item} className="flex gap-3 text-[1.0625rem] leading-[1.7] text-[#1b2430]">
                <span
                  aria-hidden="true"
                  className="mt-[0.55rem] size-1.5 shrink-0 rounded-full bg-[#0033ad]"
                />
                <span className="md:text-justify md:hyphens-auto">{item}</span>
              </li>
            ))}
          </ul>
        </aside>
        <section className="mt-16" aria-labelledby="criteria">
          <h2 id="criteria" className={bookHeading}>
            {dictionary.evaluation.criteriaTitle}
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {dictionary.evaluation.criteria.map((criterion) => (
              <li key={criterion.title} className={`${softCard} flex items-stretch gap-4 p-4 md:gap-5 md:p-5`}>
                <div className="min-w-0 flex-1 py-1">
                  <h3 className="text-[1.0625rem] font-semibold leading-[1.4] text-[#1b2430]">
                    {criterion.title}
                  </h3>
                  <p className="mt-2 text-[1.0625rem] leading-[1.65] text-[#1b2430] md:text-justify">
                    {criterion.looksAt}
                  </p>
                </div>
                <div
                  className="flex w-[4.75rem] shrink-0 flex-col items-center justify-center self-center rounded-lg border border-[#c5d0e0] bg-white px-2 py-3 text-center"
                  aria-label={`${criterion.points} ${dictionary.evaluation.pointsLabel}`}
                >
                  <p className="text-[1.5rem] font-semibold leading-none tabular-nums text-[#0033ad]">
                    {criterion.points}
                  </p>
                  <p className="mt-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.04em] text-[#3e4c63]">
                    {dictionary.evaluation.pointsLabel}
                  </p>
                </div>
              </li>
            ))}
            <li className={`${softCard} flex items-stretch gap-4 p-4 md:gap-5 md:p-5`}>
              <div className="min-w-0 flex-1 py-1">
                <h3 className="text-[1.0625rem] font-semibold leading-[1.4] text-[#1b2430]">
                  {dictionary.evaluation.total}
                </h3>
              </div>
              <div
                className="flex w-[4.75rem] shrink-0 flex-col items-center justify-center self-center rounded-lg border border-[#0033ad]/35 bg-white px-2 py-3 text-center"
                aria-label={`100 ${dictionary.evaluation.pointsLabel}`}
              >
                <p className="text-[1.5rem] font-semibold leading-none tabular-nums text-[#0033ad]">100</p>
                <p className="mt-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.04em] text-[#3e4c63]">
                  {dictionary.evaluation.pointsLabel}
                </p>
              </div>
            </li>
          </ul>
          <p className={`mt-6 ${bookProse}`}>{dictionary.evaluation.tieBreak}</p>
        </section>
        <div className={`mt-10 ${softCard} px-5 py-6 md:px-7 md:py-7`}>
          <ul className="space-y-3.5">
            {dictionary.evaluation.selection.map((item) => (
              <li key={item} className="flex gap-3 text-[1.0625rem] leading-[1.7] text-[#1b2430]">
                <span
                  aria-hidden="true"
                  className="mt-[0.55rem] size-1.5 shrink-0 rounded-full bg-[#0033ad]"
                />
                <span className="md:text-justify md:hyphens-auto">{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a className={secondaryLink} href="#guide-overview">
            {dictionary.nav.competition}
          </a>
          <a className={secondaryLink} href="#section-resultats">
            {dictionary.nav.results}
          </a>
        </div>
      </section>

      <section className={nextSection} aria-labelledby="section-equipes">
        <SectionHeading id="section-equipes" href={teamsHref} title={copy.title} />
        <ForumArticleTemplateBanner
          eyebrow={guide.articleTemplate.eyebrow}
          title={guide.articleTemplate.title}
          lede={guide.articleTemplate.lede}
          viewLabel={guide.articleTemplate.viewLabel}
          downloadLabel={guide.articleTemplate.downloadLabel}
        />
        <div className="mt-8 grid gap-3 md:grid-cols-3">
          <section
            className={`${softCard} border-l-[3px] border-l-[#0033ad] px-4 py-4 md:px-5 md:py-4`}
            aria-labelledby="teams-conditions"
          >
            <h4 id="teams-conditions" className="text-[1rem] font-semibold leading-snug text-[#1b2430]">
              {copy.conditionsTitle}
            </h4>
            <ul className="mt-2.5 space-y-1.5">
              {copy.conditions.map((item) => (
                <li key={item} className="flex gap-2.5 text-[0.875rem] leading-[1.45] text-[#1b2430]">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 size-1.5 shrink-0 rounded-[2px] bg-[#0033ad]"
                  />
                  <span className="hyphens-auto text-pretty md:text-justify">{item}</span>
                </li>
              ))}
            </ul>
          </section>
          <section
            className={`${softCard} border-l-[3px] border-l-[#0033ad] px-4 py-4 md:px-5 md:py-4`}
            aria-labelledby="teams-formation"
          >
            <h4 id="teams-formation" className="text-[1rem] font-semibold leading-snug text-[#1b2430]">
              {copy.formationTitle}
            </h4>
            <ul className="mt-2.5 space-y-1.5">
              {copy.formation.map((item) => (
                <li key={item} className="flex gap-2.5 text-[0.875rem] leading-[1.45] text-[#1b2430]">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 size-1.5 shrink-0 rounded-[2px] bg-[#0033ad]"
                  />
                  <span className="hyphens-auto text-pretty md:text-justify">{item}</span>
                </li>
              ))}
            </ul>
          </section>
          <section
            className={`${softCard} border-l-[3px] border-l-[#0033ad] px-4 py-4 md:px-5 md:py-4`}
            aria-labelledby="teams-displayed"
          >
            <h4 id="teams-displayed" className="text-[1rem] font-semibold leading-snug text-[#1b2430]">
              {copy.displayedTitle}
            </h4>
            <ul className="mt-2.5 space-y-1.5">
              {copy.displayed.map((item) => (
                <li key={item} className="flex gap-2.5 text-[0.875rem] leading-[1.45] text-[#1b2430]">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 size-1.5 shrink-0 rounded-[2px] bg-[#0033ad]"
                  />
                  <span className="hyphens-auto text-pretty md:text-justify">{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-[0.8125rem] leading-[1.45] text-[#4a5568] hyphens-auto text-pretty md:text-justify">
              {copy.forumPrivacyNote}
            </p>
          </section>
        </div>
        <Suspense
          fallback={
            <PublicTeamsBoard
              teams={[]}
              copy={copy}
              newTabLabel={dictionary.links.opensNewTab}
              status="loading"
            />
          }
        >
          <LivePublicTeams copy={copy} newTabLabel={dictionary.links.opensNewTab} />
        </Suspense>
        <section
          className="mt-14 overflow-hidden rounded-2xl border border-[#2454D6] bg-[#0033AD] shadow-[0_14px_32px_rgb(0_51_173_/_22%)]"
          aria-labelledby="section-leader"
        >
          <div className="bg-[#F7D117] px-5 py-4 md:px-7">
            <h2 id="section-leader" className="scroll-mt-28 text-[1.5rem] font-semibold leading-tight text-[#0033AD] md:text-[1.75rem]">
              {dictionary.workspace.accessTitle}
            </h2>
          </div>
          <div className="space-y-5 px-5 py-6 md:px-7 md:py-8">
            <p className="w-full text-[1.0625rem] leading-[1.75] text-white md:text-justify md:hyphens-auto">
              {dictionary.workspace.accessLede}
            </p>
            <p className="w-full rounded-xl border border-[#F7D117]/45 bg-[rgb(18_36_74_/_55%)] px-4 py-3 text-[1.0625rem] leading-[1.65] text-[#F7D117] md:text-justify md:hyphens-auto">
              {dictionary.workspace.accessNeedCode}
            </p>
            <Link
              className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#F7D117] px-6 text-[0.9375rem] font-semibold text-[#0033AD] transition-colors duration-150 hover:bg-[#ffe45a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7D117] md:w-auto"
              href={localePath(locale, "equipe")}
            >
              {dictionary.workspace.workspaceLink}
            </Link>
          </div>
        </section>
      </section>

      <section className={nextSection} aria-labelledby="section-resultats">
        <SectionHeading id="section-resultats" href={resultsHref} title={dictionary.results.title} />
        <Suspense fallback={<p className={`mt-8 ${justifiedText}`}>{dictionary.workspace.loading}</p>}>
          <PublishedResults locale={locale} dictionary={dictionary} />
        </Suspense>
      </section>
    </MenuBook>
    <ForumGuideVideoDock
      title={guide.forumVideoTitle}
      openLabel={guide.forumVideoOpen}
      watchLabel={guide.forumVideoWatch}
      closeLabel={guide.forumVideoClose}
      hideLabel={guide.forumVideoHide}
      showLabel={guide.forumVideoShow}
      newTabLabel={dictionary.links.opensNewTab}
    />
    </>
  );
}

async function PublishedResults({
  locale,
  dictionary,
}: {
  locale: Locale;
  dictionary: Dictionary;
}) {
  const result = await readPublishedResult();

  return result === null ? (
          <div className="mt-8 space-y-4">
            <p className={justifiedText}>{dictionary.results.empty}</p>
            <p className={justifiedText}>{dictionary.results.pendingNote}</p>
            <p>
              <Link className={textLink} href={localePath(locale, "annonces")}>
                {dictionary.nav.announcements}
              </Link>
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            <ol className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
              {result.places.map((place) => {
                const tone = placeAppearance(place.place);
                const label =
                  place.place <= 3
                    ? dictionary.participatingTeams.places[place.place - 1]
                    : `${dictionary.participatingTeams.placeLabel} ${place.place}`;
                return (
                  <li key={place.teamId} className={`flex h-full flex-col overflow-hidden rounded-2xl ${tone.shell}`}>
                    <div className={`flex min-w-0 items-start gap-3 px-4 py-4 ${tone.namePlate}`}>
                      <p
                        className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[1.05rem] font-bold tabular-nums ${tone.badge}`}
                      >
                        <span className="sr-only">{label} </span>
                        {place.place}
                      </p>
                      <h3
                        className="min-w-0 truncate text-[1.2rem] font-bold leading-[1.25] tracking-[-0.01em] md:text-[1.3rem]"
                        title={place.name}
                      >
                        {place.name}
                      </h3>
                    </div>
                    <div className={`mt-auto px-4 py-4 ${tone.body}`}>
                      {place.articleUrl ? (
                        <ForumArticleButton
                          href={place.articleUrl}
                          label={dictionary.participatingTeams.readArticle}
                          newTabLabel={dictionary.links.opensNewTab}
                        />
                      ) : (
                        <p className={`text-[0.9375rem] leading-[1.5] ${tone.quiet}`}>
                          {dictionary.participatingTeams.articleMissing}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
            <ArticleBody text={result.statement[locale]} />
            {result.hasWorkbook ? (
              <ResultsWorkbookButton
                label={dictionary.results.fullResults}
                href={result.workbookUrl}
                newTabLabel={dictionary.links.opensNewTab}
              />
            ) : null}
            <p>
              <Link className={textLink} href={localePath(locale, "annonces")}>
                {dictionary.nav.announcements}
              </Link>
            </p>
          </div>
        );
}
