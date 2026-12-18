import Link from "next/link";
import type { ReactNode } from "react";
import { AnimatedBar } from "@/components/AnimatedBar";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { sectionTitle } from "@/components/classes";
import type { Dictionary } from "@/content/types";
import { percentOf, programFigures, teamsByCity, teamsBySector } from "@/lib/competition-stats";
import { localePath, type Locale } from "@/lib/locales";
import { readSubmittedPublicTeams } from "@/lib/participating-teams";
import { inclusiveDayCount, listPublishedRoadmap } from "@/lib/program-roadmap";

/*
 * Accueil : « Le concours en chiffres ».
 * Uniquement des chiffres, sans nom d'équipe ni de membre. Les nombres
 * comptent depuis 0 et les barres se remplissent à l'arrivée sur la section.
 * Équipes, participants et articles viennent des inscriptions ; les
 * répartitions par ville et par secteur viennent de lib/competition-stats.
 */

export type HomeStats = {
  teams: number;
  participants: number;
  articles: number;
};

const YELLOW = "#F7D117";
const PERIWINKLE = "#8eafff";

export async function LiveHomeParticipationStats({
  locale,
  dictionary,
}: {
  locale: Locale;
  dictionary: Dictionary;
}) {
  const result = await readSubmittedPublicTeams();
  const teams = result.status === "ready" ? result.teams : [];

  return (
    <HomeParticipationStats
      locale={locale}
      dictionary={dictionary}
      stats={
        teams.length > 0
          ? {
              teams: teams.length,
              participants: teams.reduce((sum, team) => sum + (team.members.length || team.memberCount), 0),
              articles: teams.filter((team) => Boolean(team.articleUrl)).length,
            }
          : null
      }
    />
  );
}

export function HomeParticipationStats({
  locale,
  dictionary,
  stats,
}: {
  locale: Locale;
  dictionary: Dictionary;
  stats: HomeStats | null;
}) {
  const home = dictionary.home;
  const competition = listPublishedRoadmap().find((phase) => phase.key === "competition");
  const researchDays = competition ? inclusiveDayCount(competition.plannedStart, competition.plannedEnd) : 0;
  const north = teamsByCity.filter((item) => item.province === "north").reduce((sum, item) => sum + item.teams, 0);
  const south = teamsByCity.filter((item) => item.province === "south").reduce((sum, item) => sum + item.teams, 0);
  const panel = "rounded-xl border border-[rgb(90_130_190_/_30%)] bg-[rgb(10_22_52_/_90%)]";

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
          <h3 className="mt-8 text-[0.875rem] font-bold uppercase tracking-[0.07em] text-[#F7D117]">
            {home.statsProgramTitle}
          </h3>
          <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
            {programFigures.map((figure) => (
              <StatTile key={figure.key} label={home.programFigures[figure.key]} panel={panel}>
                <AnimatedNumber value={figure.value} locale={locale} />
                {figure.plus ? <span className="text-[#F7D117]">+</span> : null}
              </StatTile>
            ))}
          </dl>

          <h3 className="mt-8 text-[0.875rem] font-bold uppercase tracking-[0.07em] text-[#F7D117]">
            {home.statsCompetitionTitle}
          </h3>
          <dl className="mt-3 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            <div className="flex flex-col-reverse justify-end rounded-xl bg-[#F7D117] px-5 py-5 text-[#0033AD] md:py-6">
              <dt className="mt-2 text-[0.9375rem] font-bold leading-snug">{home.statsArticles}</dt>
              <dd className="text-[3rem] font-bold leading-none md:text-[3.75rem]">
                <AnimatedNumber value={stats.articles} locale={locale} />
              </dd>
            </div>
            <StatTile label={home.statsParticipants} panel={panel}>
              <AnimatedNumber value={stats.participants} locale={locale} />
            </StatTile>
            <StatTile label={home.statsTeams} panel={panel}>
              <AnimatedNumber value={stats.teams} locale={locale} />
            </StatTile>
            <StatTile label={home.statsResearchDays} panel={panel}>
              <AnimatedNumber value={researchDays} locale={locale} />
            </StatTile>
          </dl>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <section aria-labelledby="stats-city" className={`${panel} px-5 py-5 md:px-7 md:py-6`}>
              <h3 id="stats-city" className="text-[1.25rem] font-bold text-white">
                {home.statsByCity}
              </h3>
              <ul className="mt-5 space-y-5">
                {teamsByCity.map((item, index) => {
                  const percent = percentOf(item.teams);
                  return (
                    <li key={item.city}>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[1.125rem] font-semibold text-white">{item.city}</span>
                        <span className="text-[1.5rem] font-bold leading-none text-[#F7D117]">
                          <AnimatedNumber value={percent} locale={locale} />
                          <span className="text-[1.125rem]">&nbsp;%</span>
                        </span>
                      </div>
                      <div className="mt-2">
                        <AnimatedBar percent={percent} color={index === 0 ? YELLOW : PERIWINKLE} />
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-5 border-t border-[rgb(90_130_190_/_25%)] pt-4 text-[0.9375rem] text-[#c5d0e2]">
                {home.statsNorthKivu} <strong className="text-white">{percentOf(north)}&nbsp;%</strong>
                <span aria-hidden="true"> · </span>
                <span className="sr-only">, </span>
                {home.statsSouthKivu} <strong className="text-white">{percentOf(south)}&nbsp;%</strong>
              </p>
            </section>

            <section aria-labelledby="stats-sector" className={`${panel} px-5 py-5 md:px-7 md:py-6`}>
              <h3 id="stats-sector" className="text-[1.25rem] font-bold text-white">
                {home.statsBySector}
              </h3>
              <ul className="mt-5 space-y-3.5">
                {teamsBySector.map((item, index) => {
                  const percent = percentOf(item.teams);
                  return (
                    <li key={item.sector} className="grid grid-cols-[7.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 sm:grid-cols-[9.5rem_minmax(0,1fr)_3.75rem]">
                      <span className="text-[0.9375rem] font-semibold leading-tight text-white">
                        {home.sectors[item.sector]}
                      </span>
                      <AnimatedBar percent={percent} color={index === 0 ? YELLOW : PERIWINKLE} />
                      <span className="text-right text-[1.125rem] font-bold leading-none text-[#F7D117]">
                        <AnimatedNumber value={percent} locale={locale} />
                        <span className="text-[0.9375rem]">&nbsp;%</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <p className="mt-3 text-center text-[0.875rem] text-[#8ea3c4]">{home.statsBreakdownNote}</p>
        </>
      ) : (
        <p className={`mx-auto mt-8 max-w-2xl ${panel} px-5 py-6 text-center text-[1rem] leading-[1.6] text-[#dfe8ff]`}>
          {home.statsEmpty}
        </p>
      )}

      <div className="mt-8 flex justify-center">
        <Link
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[2px] border border-[#5b8cff] px-6 text-[0.9375rem] font-semibold text-white transition-colors duration-150 hover:bg-[#0033AD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b7cdff]"
          href={localePath(locale, "equipes")}
        >
          {home.statsLink}
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}

function StatTile({ label, panel, children }: { label: string; panel: string; children: ReactNode }) {
  return (
    <div className={`flex flex-col-reverse justify-end px-5 py-5 md:py-6 ${panel}`}>
      <dt className="mt-2 text-[0.9375rem] font-semibold leading-snug text-[#c5d0e2]">{label}</dt>
      <dd className="text-[3rem] font-bold leading-none text-white md:text-[3.75rem]">{children}</dd>
    </div>
  );
}
