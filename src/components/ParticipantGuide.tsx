import type { ReactNode } from "react";
import { AdaUsdEstimate } from "@/components/AdaUsdEstimate";
import { supportText } from "@/components/classes";
import { ExternalLink } from "@/components/ExternalLink";
import { ForumArticleTemplateBanner } from "@/components/ForumArticleTemplateBanner";
import { ForumGuideVideo } from "@/components/ForumGuideVideo";
import { SectionHeading } from "@/components/MenuBook";
import type { Dictionary } from "@/content/types";
import { localePath, type Locale } from "@/lib/locales";

export function guideSectionLinks(dictionary: Dictionary) {
  const guide = dictionary.guide;
  return [
    { id: "guide-overview", label: guide.overviewTitle },
    { id: "guide-forum", label: guide.forumTitle },
    { id: "guide-presentation", label: guide.presentationTitle },
    { id: "guide-who", label: guide.whoTitle },
    { id: "guide-domains", label: dictionary.home.domainsTitle },
    { id: "guide-research", label: guide.researchTitle },
    { id: "guide-deliverable", label: guide.deliverableTitle },
    { id: "guide-ethics", label: guide.ethicsTitle },
    { id: "guide-workshop", label: guide.workshopTitle },
    { id: "guide-rewards", label: guide.rewardsTitle },
  ];
}

const headingClass =
  "scroll-mt-28 text-left text-[1.5rem] font-semibold leading-[1.25] text-[#1b2430] md:text-[1.75rem]";
const sectionGap = "mt-16 md:mt-20";
const proseClass =
  "mt-4 w-full text-[1.0625rem] leading-[1.75] text-[#1b2430] md:text-justify md:hyphens-auto";
const leadClass =
  "mt-5 w-full text-[1.125rem] leading-[1.7] text-[#1b2430] md:text-justify md:hyphens-auto";
const softCard = "rounded-xl border border-[#c5d0e0] bg-[#f7f9fc]";

function PointCard({
  title,
  items,
  footer,
}: {
  title?: string;
  items: readonly string[];
  footer?: ReactNode;
}) {
  return (
    <div className={`mt-6 w-full ${softCard} px-5 py-6 md:px-7 md:py-7`}>
      {title ? (
        <p className="text-[1.0625rem] font-semibold leading-[1.45] text-[#1b2430]">{title}</p>
      ) : null}
      <ul className={title ? "mt-5 space-y-3.5" : "space-y-3.5"}>
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-[1.0625rem] leading-[1.7] text-[#1b2430]">
            <span
              aria-hidden="true"
              className="mt-[0.55rem] size-1.5 shrink-0 rounded-full bg-[#0033ad]"
            />
            <span className="md:text-justify md:hyphens-auto">{item}</span>
          </li>
        ))}
      </ul>
      {footer}
    </div>
  );
}

function Prose({ children, lead = false }: { children: string; lead?: boolean }) {
  return <p className={lead ? leadClass : proseClass}>{children}</p>;
}

function GuideHeading({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className={headingClass}>
      {children}
    </h2>
  );
}

export function ParticipantGuide({
  locale,
  dictionary,
}: {
  locale: Locale;
  dictionary: Dictionary;
}) {
  const guide = dictionary.guide;

  return (
    <>
      <section aria-labelledby="guide-overview">
        <SectionHeading
          id="guide-overview"
          href={localePath(locale, "concours")}
          title={guide.overviewTitle}
        />
        <Prose lead>{guide.lede}</Prose>
        <Prose>{guide.overview}</Prose>
      </section>

      <section className={sectionGap} aria-labelledby="guide-forum">
        <GuideHeading id="guide-forum">{guide.forumTitle}</GuideHeading>
        <Prose lead>{guide.forumIntro}</Prose>
        <p className={`mt-6 font-semibold text-[#1b2430]`}>{guide.forumCanLead}</p>
        <ul className="mt-4 space-y-3">
          {guide.forumCan.map((item) => (
            <li key={item} className="flex gap-3 text-[1.0625rem] leading-[1.7] text-[#1b2430]">
              <span
                aria-hidden="true"
                className="mt-[0.55rem] size-1.5 shrink-0 rounded-full bg-[#0033ad]"
              />
              <span className="md:text-justify md:hyphens-auto">{item}</span>
            </li>
          ))}
        </ul>
        <p className={`mt-6 ${proseClass}`}>
          {guide.forumAccess}{" "}
          <ExternalLink newTabLabel={dictionary.links.opensNewTab} />
        </p>
        <Prose>{guide.forumCompetition}</Prose>
        <ForumArticleTemplateBanner
          eyebrow={guide.articleTemplate.eyebrow}
          title={guide.articleTemplate.title}
          lede={guide.articleTemplate.lede}
          viewLabel={guide.articleTemplate.viewLabel}
          downloadLabel={guide.articleTemplate.downloadLabel}
        />
        <p className={`${proseClass}`}>
          <span className="font-semibold text-[#0033ad]">{guide.forumAccountLabel}</span>{" "}
          {guide.forumAccount}
        </p>
        <ForumGuideVideo
          title={guide.forumVideoTitle}
          openLabel={guide.forumVideoOpen}
          newTabLabel={dictionary.links.opensNewTab}
        />
      </section>

      <section className={sectionGap} aria-labelledby="guide-presentation">
        <GuideHeading id="guide-presentation">{guide.presentationTitle}</GuideHeading>
        {guide.presentation.map((paragraph, index) => (
          <Prose key={paragraph} lead={index === 0}>
            {paragraph}
          </Prose>
        ))}
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <aside className={`${softCard} px-5 py-5 md:px-6`}>
            <p className="text-[1.0625rem] leading-[1.7] text-[#1b2430] md:text-justify">{guide.notHackathon}</p>
          </aside>
          <aside className={`${softCard} px-5 py-5 md:px-6`}>
            <p className="text-[1.0625rem] leading-[1.7] text-[#1b2430] md:text-justify">{guide.independence}</p>
          </aside>
        </div>
      </section>

      <section className={sectionGap} aria-labelledby="guide-who">
        <GuideHeading id="guide-who">{guide.whoTitle}</GuideHeading>
        <PointCard
          items={guide.who}
          footer={
            <aside
              className="mt-6 rounded-lg border border-[#0033ad]/30 bg-white px-4 py-4 md:px-5"
              aria-labelledby="guide-sessions-requirement"
            >
              <p
                id="guide-sessions-requirement"
                className="text-[0.8125rem] font-semibold uppercase tracking-[0.06em] text-[#0033ad]"
              >
                {guide.sessionsRequirementLabel}
              </p>
              <p className="mt-2.5 text-[1.0625rem] leading-[1.7] text-[#1b2430]">
                {guide.sessionsRequirement}
              </p>
            </aside>
          }
        />
      </section>

      <section className={sectionGap} aria-labelledby="guide-domains">
        <GuideHeading id="guide-domains">{dictionary.home.domainsTitle}</GuideHeading>
        <Prose lead>{dictionary.home.domainsIntro}</Prose>
        <div className={`mt-6 w-full ${softCard} px-5 py-6 md:px-8 md:py-8`}>
          <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {dictionary.home.domains.map((domain) => (
              <li key={domain} className="flex gap-3 text-[1.0625rem] leading-[1.55] text-[#1b2430]">
                <span
                  aria-hidden="true"
                  className="mt-[0.55rem] size-1.5 shrink-0 rounded-full bg-[#0033ad]"
                />
                <span>{domain}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[0.9375rem] leading-[1.6] text-[#3e4c63] md:text-justify">
            {dictionary.program.domainsNote}
          </p>
        </div>
      </section>

      <section className={sectionGap} aria-labelledby="guide-research">
        <GuideHeading id="guide-research">{guide.researchTitle}</GuideHeading>
        <Prose lead>{guide.researchIntro}</Prose>
        <ForumArticleTemplateBanner
          eyebrow={guide.articleTemplate.eyebrow}
          title={guide.articleTemplate.title}
          lede={guide.articleTemplate.lede}
          viewLabel={guide.articleTemplate.viewLabel}
          downloadLabel={guide.articleTemplate.downloadLabel}
        />
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {guide.questions.map((question) => (
            <li key={question.title} className={`${softCard} p-4 md:p-5`}>
              <h3 className="text-[1.0625rem] font-semibold leading-[1.4] text-[#1b2430]">
                {question.title}
              </h3>
              <p className="mt-2 text-[1.0625rem] leading-[1.65] text-[#1b2430] md:text-justify">
                {question.body}
              </p>
            </li>
          ))}
        </ul>
        <Prose>{guide.researchClose}</Prose>
      </section>

      <section className={sectionGap} aria-labelledby="guide-deliverable">
        <GuideHeading id="guide-deliverable">{guide.deliverableTitle}</GuideHeading>
        <PointCard items={guide.deliverable} />
        <ForumArticleTemplateBanner
          eyebrow={guide.articleTemplate.eyebrow}
          title={guide.articleTemplate.title}
          lede={guide.articleTemplate.lede}
          viewLabel={guide.articleTemplate.viewLabel}
          downloadLabel={guide.articleTemplate.downloadLabel}
          showViewLink={false}
        />
        <div className={`mt-8 ${softCard} px-5 py-6 md:px-7 md:py-7`}>
          <h3 className="text-[1.125rem] font-semibold leading-snug text-[#1b2430]">
            {guide.articleTemplate.publishTitle}
          </h3>
          <dl className="mt-5 space-y-3 text-[1.0625rem] leading-[1.65] text-[#1b2430]">
            <div>
              <dt className="font-semibold text-[#0033ad]">{guide.articleTemplate.categoryLabel}</dt>
              <dd className="mt-1">{guide.articleTemplate.categoryValue}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0033ad]">{guide.articleTemplate.tagsLabel}</dt>
              <dd className="mt-1">{guide.articleTemplate.tagsValue}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0033ad]">{guide.articleTemplate.forumTitleLabel}</dt>
              <dd className="mt-1">{guide.articleTemplate.forumTitlePattern}</dd>
            </div>
          </dl>
          <p className="mt-5 text-[1.0625rem] leading-[1.65] text-[#1b2430] md:text-justify">
            {guide.articleTemplate.programLine}
          </p>
          <p className="mt-4 text-[0.9375rem] leading-[1.6] text-[#3e4c63] md:text-justify">
            {guide.articleTemplate.replaceNote}
          </p>
          <h3 className="mt-8 text-[1.125rem] font-semibold leading-snug text-[#1b2430]">
            {guide.articleTemplate.outlineTitle}
          </h3>
          <ul className="mt-4 space-y-2.5 text-[1.0625rem] leading-[1.65] text-[#1b2430]">
            {guide.articleTemplate.outline.map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-[0.55rem] size-1.5 shrink-0 rounded-full bg-[#0033ad]"
                />
                <span className="md:text-justify md:hyphens-auto">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={sectionGap} aria-labelledby="guide-ethics">
        <GuideHeading id="guide-ethics">{guide.ethicsTitle}</GuideHeading>
        <Prose lead>{guide.ethicsIntro}</Prose>
        <PointCard items={guide.ethics} />
        <Prose>{guide.ethicsClose}</Prose>
      </section>

      <section className={sectionGap} aria-labelledby="guide-workshop">
        <GuideHeading id="guide-workshop">{guide.workshopTitle}</GuideHeading>
        <PointCard items={guide.workshop} />
      </section>

      <section className={sectionGap} aria-labelledby="guide-rewards">
        <GuideHeading id="guide-rewards">{guide.rewardsTitle}</GuideHeading>

        <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <article className={`${softCard} px-6 py-8 md:px-8 md:py-10`} aria-label={guide.rewardsAdaAmount}>
            <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-[#0033ad]">
              {guide.rewardsAdaKicker}
            </p>
            <div className="mt-5 flex flex-wrap items-end gap-x-5 gap-y-3">
              <p className="text-[2.75rem] font-semibold leading-none tracking-[-0.03em] text-[#0033ad] sm:text-[3.25rem] md:text-[3.75rem]">
                {guide.rewardsAdaAmount}
              </p>
              <AdaUsdEstimate
                locale={locale}
                copy={{
                  approx: guide.rewardsUsdApprox,
                  rate: guide.rewardsUsdRate,
                  loading: guide.rewardsUsdLoading,
                  unavailable: guide.rewardsUsdUnavailable,
                }}
              />
            </div>
            <p className="mt-5 text-[1.25rem] font-semibold leading-[1.35] text-[#1b2430] md:text-[1.375rem]">
              {guide.rewardsAdaLead}
            </p>
            <p className="mt-4 text-[1.0625rem] leading-[1.75] text-[#1b2430] md:text-justify md:hyphens-auto">
              {guide.rewardsAdaBody}
            </p>
          </article>

          <article className={`${softCard} px-6 py-8 md:px-7 md:py-9`} aria-label={guide.rewardsMerchTitle}>
            <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-[#3e4c63]">
              {guide.rewardsMerchKicker}
            </p>
            <h3 className="mt-4 text-[1.25rem] font-semibold leading-[1.35] text-[#1b2430] md:text-[1.375rem]">
              {guide.rewardsMerchTitle}
            </h3>
            <p className="mt-4 text-[1.0625rem] leading-[1.75] text-[#1b2430] md:text-justify md:hyphens-auto">
              {guide.rewardsMerchBody}
            </p>
          </article>
        </div>

        <p className={`mt-6 w-full ${supportText}`}>{guide.rewardsNote}</p>
      </section>
    </>
  );
}
