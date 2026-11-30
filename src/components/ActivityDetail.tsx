import Link from "next/link";
import { ArticleBody } from "@/components/ArticleBody";
import { ActivityGallery } from "@/components/ActivityGallery";
import { ActivitySpeakers } from "@/components/ActivitySpeakers";
import { EditorialHero } from "@/components/EditorialHero";
import { justifiedText, pageTitle, sectionTitle, supportText, textLink } from "@/components/classes";
import { ExternalLink } from "@/components/ExternalLink";
import type { Dictionary } from "@/content/types";
import {
  formatCivilDate,
  type PublicActivity,
} from "@/lib/documented-activities";
import type { Locale } from "@/lib/locales";
import { localePath } from "@/lib/locales";
import { splitRichHero } from "@/lib/rich-text";

export function ActivityDetail({
  activity,
  locale,
  dictionary,
}: {
  activity: PublicActivity;
  locale: Locale;
  dictionary: Dictionary;
}) {
  const copy = dictionary.activities;
  const cover = activity.images[0] ?? null;
  const split = cover ? null : splitRichHero(activity.description);
  const heroSrc = cover?.src ?? split?.heroSrc ?? null;
  const bodyText = cover ? activity.description : (split?.body ?? activity.description);
  const galleryImages = cover ? activity.images.slice(1) : activity.images;
  const dateLabel = activity.occurredUntil
    ? `${formatCivilDate(activity.occurredOn, locale)} – ${formatCivilDate(activity.occurredUntil, locale)}`
    : formatCivilDate(activity.occurredOn, locale);
  const facts = [
    copy.categories[activity.category],
    dateLabel,
    activity.format === "online" ? copy.formatOnline : null,
    activity.format === "in_person" ? copy.formatInPerson : null,
    activity.location,
  ].filter((item): item is string => Boolean(item));

  return (
    <article className="mx-auto w-full max-w-[52rem]">
      {heroSrc ? (
        <EditorialHero src={heroSrc} alt={cover?.alt ?? activity.title} caption={cover?.caption || undefined} />
      ) : null}

      <header className={heroSrc ? "mt-7 md:mt-9" : undefined}>
        <p className={supportText}>{facts.join(" · ")}</p>
        <h1 className={`mt-3 max-w-none ${pageTitle}`}>{activity.title}</h1>
        {activity.summary ? (
          <p className={`mt-5 text-[1.0625rem] leading-[1.65] text-ink md:text-[1.125rem] md:leading-[1.7]`}>
            {activity.summary}
          </p>
        ) : null}
      </header>

      {bodyText ? (
        <div className="mt-7 w-full md:mt-8">
          <ArticleBody text={bodyText} />
        </div>
      ) : null}

      {activity.highlights ? (
        <section className="mt-10 w-full">
          <h2 className={sectionTitle}>{copy.highlights}</h2>
          <div className={`mt-4 whitespace-pre-wrap ${justifiedText}`}>{activity.highlights}</div>
        </section>
      ) : null}

      <ActivitySpeakers
        title={copy.speakers}
        speakers={activity.speakers}
        profileLabel={copy.profile}
        biographyMissing={copy.biographyMissing}
        newTabLabel={dictionary.links.opensNewTab}
      />

      <ActivityGallery
        title={copy.gallery}
        images={galleryImages}
        enlargeLabel={copy.enlarge}
        closeLabel={copy.closeImage}
        previousLabel={copy.previousImage}
        nextLabel={copy.nextImage}
      />

      {activity.resources.length > 0 ? (
        <section className="mt-10">
          <h2 className={sectionTitle}>{copy.resources}</h2>
          <ul className="mt-4 space-y-3">
            {activity.resources.map((resource) => (
              <li key={resource.id}>
                <ExternalLink href={resource.url} newTabLabel={dictionary.links.opensNewTab}>
                  {resource.title}
                </ExternalLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="mt-10">
        <Link className={textLink} href={localePath(locale, "activites")}>
          {dictionary.actions.backToActivities}
        </Link>
      </p>
    </article>
  );
}
