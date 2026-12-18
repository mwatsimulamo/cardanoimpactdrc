import Link from "next/link";
import { ArticleBody } from "@/components/ArticleBody";
import type { Dictionary } from "@/content/types";
import { localePath, type Locale } from "@/lib/locales";
import type { PublishedPlace, PublishedResult } from "@/lib/public-data";
import { resultDisplayName } from "@/lib/team-display";

/*
 * Section « Résultats » du concours : bandeau d'annonce, podium (2 · 1 · 3 sur
 * grand écran, 1 · 2 · 3 sur mobile), suite du classement, mot du jury et lien
 * vers le tableau complet. Tous les textes restent foncés sur fond clair
 * (contraste AA ou mieux) et les noms d'équipe ne sont jamais tronqués.
 */

const INK = "text-[#0b1736]";
const BODY = "text-[#1b2430]";
const QUIET = "text-[#3e4c63]";

const subHeading = `scroll-mt-28 text-[1.375rem] font-semibold leading-tight md:text-[1.5rem] ${INK}`;

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033AD]";

type Medal = {
  card: string;
  band: string;
  medal: string;
  pedestal: string;
  topic: string;
  pedestalHeight: string;
  order: string;
  /** Décalage haut : avec le socle, toutes les cartes gardent la même hauteur. */
  lift: string;
};

function medalFor(place: number): Medal {
  if (place === 1) {
    return {
      card: "border-2 border-[#e9c11c] shadow-[0_18px_40px_rgb(0_51_173_/_20%)]",
      band: "bg-[#F7D117] text-[#0b1736]",
      medal: "bg-[#0033AD] text-[#F7D117] ring-4 ring-white",
      pedestal: "bg-[#0033AD] text-[#F7D117]",
      topic: "border-[#e9c11c] bg-[#fff8d6] text-[#7a5d00]",
      pedestalHeight: "md:h-20",
      order: "md:order-2",
      lift: "",
    };
  }

  if (place === 2) {
    return {
      card: "border border-[#b9c4d3] shadow-[0_12px_28px_rgb(11_23_54_/_12%)]",
      band: "bg-[#e4e9f0] text-[#0b1736]",
      medal: "bg-[#8a97ab] text-white ring-4 ring-white",
      pedestal: "bg-[#2454D6] text-white",
      topic: "border-[#8a97ab] bg-[#f1f4f8] text-[#4a566a]",
      pedestalHeight: "md:h-14",
      order: "md:order-1",
      lift: "md:pt-6",
    };
  }

  return {
    card: "border border-[#d9b08a] shadow-[0_12px_28px_rgb(11_23_54_/_12%)]",
    band: "bg-[#f6e3cf] text-[#3b230c]",
    medal: "bg-[#a0622b] text-white ring-4 ring-white",
    pedestal: "bg-[#4d74de] text-white",
    topic: "border-[#a0622b] bg-[#fbf0e4] text-[#7a4416]",
    pedestalHeight: "md:h-14",
    order: "md:order-3",
    lift: "md:pt-14",
  };
}

function placeName(dictionary: Dictionary, place: number): string {
  if (place >= 1 && place <= 3) {
    return dictionary.participatingTeams.places[place - 1] ?? `${dictionary.participatingTeams.placeLabel} ${place}`;
  }

  return `${dictionary.participatingTeams.placeLabel} ${place}`;
}

export function ResultsShowcase({
  locale,
  dictionary,
  result,
}: {
  locale: Locale;
  dictionary: Dictionary;
  result: PublishedResult | null;
}) {
  if (result === null) {
    return <PendingResults locale={locale} dictionary={dictionary} />;
  }

  const copy = dictionary.results;
  const podium = result.places.filter((place) => place.place <= 3);
  const others = result.places.filter((place) => place.place > 3);

  return (
    <div className="mt-8 space-y-14">
      <ResultsBanner copy={copy} count={result.places.length} />

      <section aria-labelledby="results-podium">
        <h3 id="results-podium" className={subHeading}>
          {copy.podiumTitle}
        </h3>
        <ol className="mx-auto mt-6 grid max-w-[56rem] gap-5 md:grid-cols-3 md:items-stretch md:gap-4">
          {podium.map((place) => (
            <PodiumCard key={place.teamId} place={place} dictionary={dictionary} />
          ))}
        </ol>
      </section>

      {others.length > 0 ? (
        <section aria-labelledby="results-ranking">
          <h3 id="results-ranking" className={subHeading}>
            {copy.rankingTitle}
          </h3>
          <ol className="mt-6 divide-y divide-[#dde4ee] overflow-hidden rounded-2xl border border-[#c5d0e0] bg-white">
            {others.map((place) => (
              <RankingRow key={place.teamId} place={place} dictionary={dictionary} />
            ))}
          </ol>
        </section>
      ) : null}

      {result.statement[locale].trim() ? (
        <section aria-labelledby="results-statement">
          <h3 id="results-statement" className={subHeading}>
            {copy.statementTitle}
          </h3>
          <div className="relative mt-6 overflow-hidden rounded-2xl border border-[#c5d0e0] border-l-[5px] border-l-[#0033AD] bg-[#f7f9fc] px-5 py-6 md:px-8 md:py-8">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-5 top-1 select-none font-serif text-[6rem] leading-none text-[#0033AD]/10"
            >
              &rdquo;
            </span>
            <div className="relative pr-8 text-[1.0625rem] leading-[1.75] md:pr-12 [&_.text-ink]:text-[#1b2430]">
              <ArticleBody text={result.statement[locale]} />
            </div>
          </div>
        </section>
      ) : null}

      {result.hasWorkbook && result.workbookUrl ? (
        <WorkbookPanel
          title={copy.workbookTitle}
          lede={copy.workbookLede}
          label={copy.fullResults}
          href={result.workbookUrl}
          newTabLabel={dictionary.links.opensNewTab}
        />
      ) : null}

      <AnnouncementsLink locale={locale} label={dictionary.nav.announcements} />
    </div>
  );
}

function ResultsBanner({ copy, count }: { copy: Dictionary["results"]; count: number }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#0033AD_0%,#00268a_60%,#0b1736_100%)] px-5 py-7 text-white shadow-[0_18px_40px_rgb(0_51_173_/_25%)] md:px-9 md:py-9">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 size-44 rounded-full bg-[#F7D117] opacity-20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 right-24 size-36 rounded-full bg-[#CE1126] opacity-20"
      />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#F7D117] px-3.5 py-1 text-[0.8125rem] font-bold uppercase tracking-[0.06em] text-[#0033AD]">
            <TrophyIcon className="size-4" />
            {copy.eyebrow}
          </p>
          <p className="mt-4 text-[1.1875rem] font-semibold leading-[1.5] text-white md:text-[1.3125rem]">
            {copy.lede}
          </p>
        </div>
        <p className="flex shrink-0 items-baseline gap-2 md:flex-col md:items-end md:gap-0">
          <span className="text-[2.75rem] font-bold leading-none tabular-nums text-[#F7D117] md:text-[3.5rem]">
            {count}
          </span>
          <span className="text-[0.9375rem] font-semibold uppercase tracking-[0.05em] text-[#dfe8ff]">
            {copy.rankedCount}
          </span>
        </p>
      </div>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1.5 bg-[linear-gradient(90deg,#0033AD_0_55%,#F7D117_55%_82%,#CE1126_82%_100%)]"
      />
    </div>
  );
}

function PodiumCard({ place, dictionary }: { place: PublishedPlace; dictionary: Dictionary }) {
  const medal = medalFor(place.place);
  const copy = dictionary.results;
  const label = placeName(dictionary, place.place);

  return (
    <li className={`flex flex-col ${medal.order} ${medal.lift}`}>
      <article className={`flex flex-1 flex-col overflow-hidden rounded-2xl bg-white ${medal.card}`}>
        <div className={`flex items-center gap-2.5 px-4 py-2.5 ${medal.band}`}>
          <span
            className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[1.0625rem] font-bold tabular-nums ${medal.medal}`}
            aria-hidden="true"
          >
            {place.place}
          </span>
          <p className="text-[0.8125rem] font-bold uppercase tracking-[0.05em]">{label}</p>
          {place.place === 1 ? <TrophyIcon className="ml-auto size-5 text-[#0033AD]" /> : null}
        </div>

        <div className="flex flex-1 flex-col gap-3 px-4 py-4">
          <div>
            <h4 className={`break-words text-[1.1875rem] font-bold leading-[1.3] ${INK}`}>
              {resultDisplayName(place.name)}
            </h4>
            {place.city ? <CityTag city={place.city} label={copy.cityLabel} /> : null}
          </div>

          {place.articleTitle ? (
            <div className={`rounded-lg border-l-[3px] px-3 py-2.5 ${medal.topic}`}>
              <p className="inline-flex items-center gap-1.5 text-[0.6875rem] font-bold uppercase tracking-[0.07em]">
                <BookIcon className="size-3.5 shrink-0" />
                {copy.researchLabel}
              </p>
              <p
                className={`mt-1 line-clamp-3 text-justify text-[0.875rem] leading-[1.5] hyphens-auto ${BODY}`}
                title={place.articleTitle}
              >
                {place.articleTitle}
              </p>
            </div>
          ) : null}

          <div className="mt-auto">
            {place.articleUrl ? (
              <a
                className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0033AD] px-4 text-center text-[0.875rem] font-semibold text-white transition-colors duration-150 hover:bg-[#002688] ${focusRing}`}
                href={place.articleUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.readArticleShort}
                <ExternalIcon className="size-4 shrink-0" />
                <span className="sr-only"> ({dictionary.links.opensNewTab})</span>
              </a>
            ) : (
              <p className={`text-[0.875rem] leading-[1.5] ${QUIET}`}>{dictionary.participatingTeams.articleMissing}</p>
            )}
          </div>
        </div>
      </article>

      <div
        aria-hidden="true"
        className={`mx-4 hidden items-center justify-center rounded-b-xl text-[1.5rem] font-bold tabular-nums md:flex ${medal.pedestal} ${medal.pedestalHeight}`}
      >
        {place.place}
      </div>
    </li>
  );
}

function RankingRow({ place, dictionary }: { place: PublishedPlace; dictionary: Dictionary }) {
  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-5 md:px-6">
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#0033AD] text-[1.0625rem] font-bold tabular-nums text-white">
          <span className="sr-only">{placeName(dictionary, place.place)} </span>
          {place.place}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h4 className={`break-words text-[1.0625rem] font-bold leading-[1.3] ${INK}`}>
              {resultDisplayName(place.name)}
            </h4>
            {place.city ? <CityTag city={place.city} label={dictionary.results.cityLabel} compact /> : null}
          </div>
          {place.articleTitle ? (
            <p
              className="mt-1 line-clamp-2 flex items-start gap-1.5 text-[0.875rem] leading-[1.5] text-[#2a3a55]"
              title={place.articleTitle}
            >
              <BookIcon className="mt-0.5 size-3.5 shrink-0 text-[#0033AD]" />
              <span>{place.articleTitle}</span>
            </p>
          ) : null}
        </div>
      </div>
      {place.articleUrl ? (
        <a
          className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#0033AD] px-4 text-[0.9375rem] font-semibold text-[#0033AD] transition-colors duration-150 hover:bg-[#0033AD] hover:text-white sm:ml-auto ${focusRing}`}
          href={place.articleUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {dictionary.results.readArticleShort}
          <ExternalIcon className="size-4 shrink-0" />
          <span className="sr-only"> ({dictionary.links.opensNewTab})</span>
        </a>
      ) : (
        <p className={`text-[0.875rem] sm:ml-auto ${QUIET}`}>{dictionary.participatingTeams.articleMissing}</p>
      )}
    </li>
  );
}

function WorkbookPanel({
  title,
  lede,
  label,
  href,
  newTabLabel,
}: {
  title: string;
  lede: string;
  label: string;
  href: string;
  newTabLabel: string;
}) {
  return (
    <section
      aria-labelledby="results-workbook"
      className="flex flex-col gap-5 rounded-2xl border border-[#c5d0e0] bg-white px-5 py-6 md:flex-row md:items-center md:gap-6 md:px-8"
    >
      <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#e7f6ee] text-[#146c43]">
        <SheetIcon className="size-7" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 id="results-workbook" className={`text-[1.25rem] font-semibold leading-tight ${INK}`}>
          {title}
        </h3>
        <p className={`mt-1.5 text-[1rem] leading-[1.6] ${BODY}`}>{lede}</p>
      </div>
      <a
        className={`inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0033AD] px-5 text-center text-[0.9375rem] font-semibold text-white transition-colors duration-150 hover:bg-[#002688] md:w-auto ${focusRing}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {label}
        <ExternalIcon className="size-4 shrink-0" />
        <span className="sr-only"> ({newTabLabel})</span>
      </a>
    </section>
  );
}

function PendingResults({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const copy = dictionary.results;

  return (
    <div className="mt-8 space-y-8">
      <div className="relative overflow-hidden rounded-2xl border border-[#c5d0e0] bg-[#f7f9fc] px-5 py-8 md:px-10 md:py-10">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,#0033AD_0_55%,#F7D117_55%_82%,#CE1126_82%_100%)]"
        />
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
          <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#0033AD] text-[#F7D117] shadow-[0_10px_24px_rgb(0_51_173_/_25%)]">
            <HourglassIcon className="size-8" />
          </span>
          <div className="min-w-0 flex-1 space-y-4">
            <h3 className={`text-[1.5rem] font-bold leading-tight md:text-[1.75rem] ${INK}`}>{copy.pendingTitle}</h3>
            <p className={`text-[1.125rem] font-semibold leading-[1.6] ${BODY}`}>{copy.empty}</p>
            <p className={`text-[1.0625rem] leading-[1.7] ${QUIET}`}>{copy.pendingNote}</p>
            <p className="flex items-start gap-3 rounded-xl border border-[#e9c11c] bg-[#fff8d6] px-4 py-3 text-[1rem] font-semibold leading-[1.55] text-[#3b2f00]">
              <CalendarIcon className="mt-0.5 size-5 shrink-0 text-[#0033AD]" />
              <span>{copy.pendingDate}</span>
            </p>
          </div>
        </div>
      </div>
      <AnnouncementsLink locale={locale} label={dictionary.nav.announcements} />
    </div>
  );
}

function AnnouncementsLink({ locale, label }: { locale: Locale; label: string }) {
  return (
    <p>
      <Link
        className={`inline-flex items-center gap-2 text-[1rem] font-semibold text-[#0033AD] underline decoration-[#0033AD]/40 underline-offset-4 transition-colors hover:decoration-[#0033AD] ${focusRing}`}
        href={localePath(locale, "annonces")}
      >
        {label}
        <span aria-hidden="true">→</span>
      </Link>
    </p>
  );
}

function CityTag({ city, label, compact = false }: { city: string; label: string; compact?: boolean }) {
  return (
    <p
      className={`inline-flex items-center gap-1 rounded-full bg-[#eef2fb] px-2.5 py-0.5 text-[0.8125rem] font-semibold text-[#0033AD] ${compact ? "" : "mt-1.5"}`}
    >
      <PinIcon className="size-3.5 shrink-0" />
      <span className="sr-only">{label} : </span>
      {city}
    </p>
  );
}

type IconProps = { className?: string };

function PinIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

function BookIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" />
      <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5M8 7h8M8 11h6" />
    </svg>
  );
}

function TrophyIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
    </svg>
  );
}

function ExternalIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

function SheetIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M4 9h16M4 15h16M10 9v12" />
    </svg>
  );
}

function HourglassIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h12M6 21h12M7 3v3a5 5 0 0 0 10 0V3M7 21v-3a5 5 0 0 1 10 0v3" />
    </svg>
  );
}

function CalendarIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}
