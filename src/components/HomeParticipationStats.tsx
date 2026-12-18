import Link from "next/link";
import type { ReactNode } from "react";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { sectionTitle } from "@/components/classes";
import type { Dictionary } from "@/content/types";
import { localePath, type Locale } from "@/lib/locales";
import { readSubmittedPublicTeams } from "@/lib/participating-teams";
import { readPublishedResult } from "@/lib/published-records";
import { resultDisplayName } from "@/lib/team-display";

/*
 * Accueil : « Équipes participantes ».
 * Chiffres clés animés (équipes, participants, articles, moyenne par équipe)
 * puis une carte par équipe : nom, sujet, état de l'article, médaille si
 * les résultats sont publiés. Aucun nom de membre n'est affiché ici.
 */

export type HomeTeam = {
  id: string;
  name: string;
  topic: string | null;
  articleUrl: string | null;
  place: number | null;
};

export type HomeStats = {
  teams: number;
  participants: number;
  articles: number;
};

export async function LiveHomeParticipationStats({
  locale,
  dictionary,
}: {
  locale: Locale;
  dictionary: Dictionary;
}) {
  const [result, published] = await Promise.all([readSubmittedPublicTeams(), readPublishedResult()]);
  const teams = result.status === "ready" ? result.teams : [];
  if (teams.length === 0) {
    return <HomeParticipationStats locale={locale} dictionary={dictionary} stats={null} teams={[]} />;
  }

  const placeByTeam = new Map((published?.places ?? []).map((item) => [item.teamId, item.place]));
  const list: HomeTeam[] = teams
    .map((team) => ({
      id: team.id,
      name: resultDisplayName(team.name),
      topic: team.articleTitle,
      articleUrl: team.articleUrl,
      place: placeByTeam.get(team.id) ?? null,
    }))
    .sort((left, right) => (left.place ?? 99) - (right.place ?? 99));

  return (
    <HomeParticipationStats
      locale={locale}
      dictionary={dictionary}
      stats={{
        teams: teams.length,
        participants: teams.reduce((sum, team) => sum + (team.members.length || team.memberCount), 0),
        articles: teams.filter((team) => Boolean(team.articleUrl)).length,
      }}
      teams={list}
    />
  );
}

const medal: Record<number, { bg: string; text: string; ring: string }> = {
  1: { bg: "#F7D117", text: "#0b1736", ring: "rgb(247 209 23 / 55%)" },
  2: { bg: "#c7d0dc", text: "#0b1736", ring: "rgb(199 208 220 / 50%)" },
  3: { bg: "#c98a4b", text: "#0b1736", ring: "rgb(201 138 75 / 55%)" },
};

export function HomeParticipationStats({
  locale,
  dictionary,
  stats,
  teams,
}: {
  locale: Locale;
  dictionary: Dictionary;
  stats: HomeStats | null;
  teams: readonly HomeTeam[];
}) {
  const home = dictionary.home;
  const teamsHref = localePath(locale, "equipes");
  const average = stats && stats.teams > 0 ? stats.participants / stats.teams : 0;

  return (
    <section className="mt-16 md:mt-24" aria-labelledby="home-participation">
      <h2 id="home-participation" className={`${sectionTitle} text-center`}>
        {home.statsTitle}
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-[1.0625rem] leading-[1.6] text-[#c5d0e2]">
        {home.statsLede}
      </p>

      {stats ? (
        <>
          <dl className="mt-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            <StatTile color="#5b8cff" label={home.statsTeams} icon={<TeamsIcon />}>
              <AnimatedNumber value={stats.teams} locale={locale} />
            </StatTile>
            <StatTile color="#3cc8c8" label={home.statsParticipants} icon={<PeopleIcon />}>
              <AnimatedNumber value={stats.participants} locale={locale} />
            </StatTile>
            <StatTile color="#F7D117" label={home.statsArticles} icon={<ArticleIcon />}>
              <AnimatedNumber value={stats.articles} locale={locale} />
            </StatTile>
            <StatTile color="#f472b6" label={home.statsAverage} icon={<ScaleIcon />}>
              <AnimatedNumber value={average} locale={locale} decimals={1} />
            </StatTile>
          </dl>

          <ul className="mt-8 grid gap-3 md:grid-cols-2 md:gap-4">
            {teams.map((team, index) => (
              <TeamCard key={team.id} team={team} index={index} dictionary={dictionary} />
            ))}
          </ul>
        </>
      ) : (
        <p className="mx-auto mt-8 max-w-2xl rounded-2xl border border-[rgb(90_130_190_/_30%)] bg-[rgb(10_22_52_/_86%)] px-5 py-6 text-center text-[1rem] leading-[1.6] text-[#dfe8ff]">
          {home.statsEmpty}
        </p>
      )}

      <div className="mt-8 flex justify-center">
        <Link
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#5b8cff] bg-[rgb(0_51_173_/_35%)] px-6 text-[0.9375rem] font-semibold text-white transition-colors duration-150 hover:bg-[#0033AD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b7cdff]"
          href={teamsHref}
        >
          {home.statsLink}
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

function StatTile({
  color,
  label,
  icon,
  children,
}: {
  color: string;
  label: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className="group relative overflow-hidden rounded-2xl border bg-[rgb(10_22_52_/_90%)] px-4 py-5 transition-transform duration-200 hover:-translate-y-0.5 md:px-5 md:py-6"
      style={{ borderColor: `color-mix(in srgb, ${color} 45%, transparent)` }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full opacity-20 blur-md transition-opacity duration-200 group-hover:opacity-35"
        style={{ backgroundColor: color }}
      />
      <span
        aria-hidden="true"
        className="relative inline-flex size-10 items-center justify-center rounded-xl"
        style={{ backgroundColor: `color-mix(in srgb, ${color} 18%, transparent)`, color }}
      >
        {icon}
      </span>
      <dd className="relative mt-3 text-[2.25rem] font-bold leading-none text-white md:text-[2.75rem]">{children}</dd>
      <dt className="relative mt-2 text-[0.875rem] font-semibold leading-snug text-[#c5d0e2] md:text-[0.9375rem]">
        {label}
      </dt>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1" style={{ backgroundColor: color }} />
    </div>
  );
}

function TeamCard({
  team,
  index,
  dictionary,
}: {
  team: HomeTeam;
  index: number;
  dictionary: Dictionary;
}) {
  const home = dictionary.home;
  const tone = team.place ? medal[team.place] : undefined;
  const placeLabel =
    team.place && team.place <= 3
      ? dictionary.participatingTeams.places[team.place - 1]
      : team.place
        ? `${dictionary.participatingTeams.placeLabel} ${team.place}`
        : null;

  return (
    <li
      className="group relative flex gap-4 overflow-hidden rounded-2xl border bg-[rgb(10_22_52_/_90%)] p-4 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 md:p-5"
      style={{ borderColor: tone ? tone.ring : "rgb(90 130 190 / 30%)" }}
    >
      {tone ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full opacity-15 blur-md"
          style={{ backgroundColor: tone.bg }}
        />
      ) : null}

      <span
        className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-[1rem] font-bold tabular-nums"
        style={
          tone
            ? { backgroundColor: tone.bg, color: tone.text }
            : { backgroundColor: "rgb(91 140 255 / 16%)", color: "#b7cdff", border: "1px solid rgb(91 140 255 / 40%)" }
        }
      >
        {tone ? <TrophyIcon /> : String(index + 1).padStart(2, "0")}
        {placeLabel ? <span className="sr-only"> {placeLabel}</span> : null}
      </span>

      <div className="relative min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h3 className="break-words text-[1.125rem] font-bold leading-snug text-white">{team.name}</h3>
          {placeLabel ? (
            <span
              className="rounded-full px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-[0.05em]"
              style={{ backgroundColor: tone?.bg ?? "#5b8cff", color: tone?.text ?? "#0b1736" }}
            >
              {placeLabel}
            </span>
          ) : null}
        </div>

        <p
          className={`mt-1.5 line-clamp-3 font-serif text-[0.9375rem] leading-[1.5] ${
            team.topic ? "italic text-[#dfe8ff]" : "text-[#8ea3c4]"
          }`}
        >
          {team.topic ? <>&laquo;&nbsp;{team.topic}&nbsp;&raquo;</> : home.statsTopicPending}
        </p>

        <div className="mt-3">
          {team.articleUrl ? (
            <a
              href={team.articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(61_207_142_/_55%)] bg-[rgb(61_207_142_/_14%)] px-2.5 py-1 text-[0.8125rem] font-semibold text-[#b6ecd4] transition-colors hover:bg-[rgb(61_207_142_/_28%)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3dcf8e]"
            >
              <CheckIcon />
              {home.statsArticlePublished}
              <span aria-hidden="true">↗</span>
              <span className="sr-only"> ({dictionary.links.opensNewTab})</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(246_212_138_/_40%)] bg-[rgb(246_212_138_/_10%)] px-2.5 py-1 text-[0.8125rem] font-semibold text-[#f6d48a]">
              {home.statsArticlePending}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}

function iconProps() {
  return {
    className: "size-5",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
}

function TeamsIcon() {
  return (
    <svg {...iconProps()}>
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M3 20a6 6 0 0 1 12 0M14.5 20a4.5 4.5 0 0 1 7-3.7" />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg {...iconProps()}>
      <circle cx="12" cy="7" r="3.5" />
      <path d="M5 21a7 7 0 0 1 14 0" />
    </svg>
  );
}

function ArticleIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M14 3v5h5M9 13h7M9 17h5" />
    </svg>
  );
}

function ScaleIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg {...iconProps()}>
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}
