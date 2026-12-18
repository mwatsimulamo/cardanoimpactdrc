import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { sectionTitle } from "@/components/classes";
import { PhaseTodayChip, PhaseTodayLine } from "@/components/PhaseTodayMarker";
import type { Dictionary } from "@/content/types";
import { type Locale } from "@/lib/locales";
import { readPublishedRoadmap } from "@/lib/published-records";
import {
  calendarDisplayStatus,
  inclusiveDayCount,
  isStageActive,
  isStageFilled,
  legendStatuses,
  phaseTargetHref,
  programCalendarSpan,
  progressRatio,
  type PhaseKey,
  type PublishedRoadmapPhase,
} from "@/lib/program-roadmap";

/*
 * Calendrier de l'accueil, en forme d'affiche :
 * 1. une frise jour par jour (13 nov. → 18 déc.) avec une barre par étape ;
 *    chaque ligne est cliquable et porte son statut, ses dates et sa durée ;
 * 2. l'avancement : anneau de pourcentage, étape en cours, prochaine étape
 *    et étapes reliées (l'étape 7 de la frise mène aux résultats).
 * Les statuts restent ceux validés par l'organisateur (jamais déduits de la date).
 */

/** Une couleur d'identité par étape (lisible sur fond sombre). */
const phaseColor: Record<PhaseKey, string> = {
  sessions_signup: "#5b8cff",
  training: "#3cc8c8",
  teams: "#a78bfa",
  competition: "#f7d117",
  workshop_signup: "#ff8a65",
  jury: "#f472b6",
  closing: "#ff5a6e",
};

type DisplayStatus = (typeof legendStatuses)[number];

const statusChip: Record<DisplayStatus, { text: string; bg: string; border: string }> = {
  upcoming: { text: "#f6d48a", bg: "rgb(246 212 138 / 12%)", border: "rgb(246 212 138 / 40%)" },
  current: { text: "#b6ecd4", bg: "rgb(61 207 142 / 16%)", border: "rgb(61 207 142 / 55%)" },
  done: { text: "#cfdcff", bg: "rgb(91 140 255 / 16%)", border: "rgb(91 140 255 / 45%)" },
  postponed: { text: "#c5d0e2", bg: "rgb(142 163 196 / 14%)", border: "rgb(142 163 196 / 40%)" },
};

const ink = "text-[#eef3fb]";
const soft = "text-[#c5d0e2]";

export async function PhaseTimeline({
  locale,
  dictionary,
}: {
  locale: Locale;
  dictionary: Dictionary;
  heading?: string;
}) {
  const phases = (await readPublishedRoadmap()).phases;
  return <PhaseCalendar locale={locale} dictionary={dictionary} phases={phases} />;
}

export function PhaseCalendar({
  locale,
  dictionary,
  phases,
}: {
  locale: Locale;
  dictionary: Dictionary;
  phases: readonly PublishedRoadmapPhase[];
}) {
  const home = dictionary.home;
  const totalDays = inclusiveDayCount(programCalendarSpan.start, programCalendarSpan.end);
  const current = phases.filter((phase) => isStageActive(phase.status));
  const doneCount = phases.filter((phase) => isStageFilled(phase.status)).length;
  const fill = progressRatio(phases);

  return (
    <section className="mt-16 md:mt-24" aria-labelledby="home-phases">
      <h2 id="home-phases" className={`scroll-mt-28 text-center ${sectionTitle}`}>
        {home.phasesRange}
      </h2>

      <ul className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <SummaryChip>
          <strong className="tabular-nums text-white">{phases.length}</strong> {home.phasesStepsLabel}
        </SummaryChip>
        <SummaryChip>
          <strong className="tabular-nums text-white">{totalDays}</strong> {home.phasesTotalDays}
        </SummaryChip>
        {current.map((phase) => (
          <SummaryChip key={phase.key} tone="current">
            <span aria-hidden="true" className="relative inline-flex size-2.5">
              <span className="absolute inset-0 rounded-full bg-[#3dcf8e] opacity-70 motion-safe:animate-ping" />
              <span className="relative size-2.5 rounded-full bg-[#3dcf8e]" />
            </span>
            <span>
              {home.phasesNow} : <strong className="text-white">{dictionary.phases[phase.key].title}</strong>
            </span>
          </SummaryChip>
        ))}
      </ul>

      <CalendarStrip locale={locale} dictionary={dictionary} phases={phases} totalDays={totalDays} />

      <ProgressPanel dictionary={dictionary} phases={phases} doneCount={doneCount} fill={fill} />
    </section>
  );
}

function SummaryChip({ children, tone }: { children: ReactNode; tone?: "current" }) {
  return (
    <li
      className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-1.5 text-[0.9375rem] leading-snug ${
        tone === "current"
          ? "border-[rgb(61_207_142_/_55%)] bg-[rgb(61_207_142_/_14%)] text-[#b6ecd4]"
          : "border-[rgb(90_130_190_/_35%)] bg-[rgb(10_22_52_/_86%)] text-[#c5d0e2]"
      }`}
    >
      {children}
    </li>
  );
}

/* ---------- Frise jour par jour ---------- */

type Day = { iso: string; date: number; weekend: boolean; monthStart: boolean };

function spanDays(): Day[] {
  const [y, m, d] = programCalendarSpan.start.split("-").map(Number);
  const total = inclusiveDayCount(programCalendarSpan.start, programCalendarSpan.end);
  return Array.from({ length: total }, (_, index) => {
    const value = new Date(Date.UTC(y, m - 1, d + index));
    const weekday = value.getUTCDay();
    return {
      iso: value.toISOString().slice(0, 10),
      date: value.getUTCDate(),
      weekend: weekday === 0 || weekday === 6,
      monthStart: index === 0 || value.getUTCDate() === 1,
    };
  });
}

function monthSegments(locale: Locale, days: readonly Day[]) {
  const format = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const segments: { label: string; start: number; length: number }[] = [];
  days.forEach((day, index) => {
    if (day.monthStart) {
      segments.push({ label: format.format(new Date(`${day.iso}T00:00:00Z`)), start: index, length: 0 });
    }
    segments[segments.length - 1].length += 1;
  });
  return segments;
}

function barStyle(status: DisplayStatus, color: string): CSSProperties {
  if (status === "upcoming") {
    return {
      backgroundImage: `repeating-linear-gradient(135deg, ${color} 0 6px, color-mix(in srgb, ${color} 40%, transparent) 6px 12px)`,
      opacity: 0.9,
    };
  }

  if (status === "postponed") {
    return { border: `2px dashed ${color}`, backgroundColor: "transparent", opacity: 0.75 };
  }

  if (status === "current") {
    return {
      backgroundColor: color,
      boxShadow: `0 0 0 3px color-mix(in srgb, ${color} 35%, transparent), 0 0 18px color-mix(in srgb, ${color} 70%, transparent)`,
    };
  }

  return { backgroundColor: color };
}

function CalendarStrip({
  locale,
  dictionary,
  phases,
  totalDays,
}: {
  locale: Locale;
  dictionary: Dictionary;
  phases: readonly PublishedRoadmapPhase[];
  totalDays: number;
}) {
  const days = spanDays();
  const months = monthSegments(locale, days);
  const columns: CSSProperties = { gridTemplateColumns: `repeat(${totalDays}, minmax(0, 1fr))` };
  // Sur mobile, seuls le premier jour, les débuts de mois et le dernier jour sont numérotés.
  const keyDays = new Set(
    days.filter((day, index) => day.monthStart || index === days.length - 1).map((day) => day.iso),
  );
  const row = "lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-x-5";

  return (
    <figure
      className="mt-8 overflow-hidden rounded-2xl border border-[rgb(90_130_190_/_30%)] bg-[linear-gradient(180deg,rgb(12_28_68_/_92%),rgb(8_18_44_/_92%))] px-3 py-5 shadow-[0_20px_50px_rgb(0_0_0_/_35%)] sm:px-5 md:px-7 md:py-7"
      aria-label={dictionary.home.phasesRange}
    >
      {/* En-tête : mois, jours, repère du jour */}
      <div className={`${row} px-2`} aria-hidden="true">
        <span className="hidden self-end pb-1 text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#b7cdff] lg:block">
          {phases.length} {dictionary.home.phasesStepsLabel}
        </span>
        <div>
          <div className="grid" style={columns}>
            {months.map((month) => (
              <p
                key={month.label}
                className="border-l-2 border-[#F7D117] pl-2 text-[0.8125rem] font-bold uppercase tracking-[0.06em] text-[#F7D117] md:text-[0.875rem]"
                style={{ gridColumn: `${month.start + 1} / span ${month.length}` }}
              >
                {month.label}
              </p>
            ))}
          </div>
          <div className="mt-2 grid" style={columns}>
            {days.map((day, index) => (
              <span
                key={day.iso}
                style={{ gridColumn: index + 1, gridRow: 1 }}
                className={`text-center text-[0.625rem] font-semibold tabular-nums leading-6 md:text-[0.6875rem] ${
                  day.weekend ? "text-[#8ea3c4]" : "text-[#dfe8ff]"
                } ${keyDays.has(day.iso) ? "" : "hidden md:block"}`}
              >
                {day.date}
              </span>
            ))}
          </div>
          <PhaseTodayChip start={programCalendarSpan.start} totalDays={totalDays} label={dictionary.home.phasesToday} />
        </div>
      </div>

      {/* Une ligne cliquable par étape : statut, dates, durée et barre */}
      <ol className="mt-1 divide-y divide-[rgb(90_130_190_/_18%)]">
        {phases.map((phase, index) => {
          const status = calendarDisplayStatus(phase.status);
          const color = phaseColor[phase.key];
          const offset = inclusiveDayCount(programCalendarSpan.start, phase.plannedStart) - 1;
          const length = inclusiveDayCount(phase.plannedStart, phase.plannedEnd);
          const copy = dictionary.phases[phase.key];
          const dayLabel = length === 1 ? dictionary.home.phaseDay : dictionary.home.phaseDays;
          const active = status === "current";
          return (
            <li key={phase.key} id={`home-phase-${phase.key}`} className="scroll-mt-28">
              <Link
                href={phaseTargetHref(locale, phase.key)}
                className={`group my-1 block rounded-xl px-2 py-3 transition-colors duration-150 hover:bg-[rgb(176_204_242_/_7%)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#b7cdff] lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-center lg:gap-x-5 ${
                  active ? "bg-[rgb(61_207_142_/_8%)] ring-1 ring-[rgb(61_207_142_/_45%)]" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[0.9375rem] font-bold tabular-nums text-[#0b1736]"
                    style={{ backgroundColor: color }}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`flex items-start gap-1.5 text-[1rem] font-semibold leading-snug text-pretty ${ink}`}>
                      <span className="underline-offset-4 group-hover:underline" style={{ textDecorationColor: color }}>
                        {copy.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="ml-auto shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                        style={{ color }}
                      >
                        →
                      </span>
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusChip status={status} label={dictionary.timeline[status]} />
                      <span className="rounded-md bg-[rgb(176_204_242_/_12%)] px-2 py-0.5 text-[0.75rem] font-semibold tabular-nums text-[#dfe8ff]">
                        {length} {dayLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[0.875rem] text-[#dfe8ff]">
                      <CalendarIcon className="size-3.5 shrink-0" style={{ color }} />
                      <time dateTime={phase.plannedStart}>{copy.when}</time>
                    </p>
                  </div>
                </div>

                <div className="relative mt-3 h-8 lg:mt-0">
                  <div
                    className="pointer-events-none absolute inset-0 grid overflow-hidden rounded-md bg-[rgb(176_204_242_/_4%)]"
                    style={columns}
                    aria-hidden="true"
                  >
                    {days.map((day) => (
                      <span
                        key={day.iso}
                        className={`${day.weekend ? "bg-[rgb(176_204_242_/_9%)]" : ""} ${
                          day.monthStart && day.iso !== programCalendarSpan.start
                            ? "border-l border-dashed border-[#F7D117]/40"
                            : ""
                        }`}
                      />
                    ))}
                  </div>
                  <div className="relative grid h-full items-center" style={columns} aria-hidden="true">
                    <span
                      className="flex h-7 min-w-2 items-center justify-center overflow-hidden rounded-md text-[0.75rem] font-bold text-[#0b1736] transition-transform duration-150 group-hover:scale-y-110"
                      style={{ gridColumn: `${offset + 1} / span ${length}`, ...barStyle(status, color) }}
                    >
                      {phase.key === "closing" ? (
                        <StarIcon className="size-4 shrink-0 text-white drop-shadow" />
                      ) : length >= 5 ? (
                        <span className="hidden rounded bg-white/85 px-1.5 py-px tabular-nums leading-tight sm:inline">
                          {length} {dayLabel}
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <PhaseTodayLine start={programCalendarSpan.start} totalDays={totalDays} />
                </div>
              </Link>
            </li>
          );
        })}
      </ol>

      {/* Légende */}
      <figcaption className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[rgb(90_130_190_/_25%)] px-2 pt-4">
        <span className="text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#b7cdff]">
          {dictionary.home.phasesLegendTitle}
        </span>
        {legendStatuses.map((status) => (
          <span key={status} className={`inline-flex items-center gap-2 text-[0.8125rem] ${soft}`}>
            <span aria-hidden="true" className="inline-block h-3 w-7 rounded-sm" style={barStyle(status, "#b7cdff")} />
            {dictionary.timeline[status]}
          </span>
        ))}
        <span className={`inline-flex items-center gap-2 text-[0.8125rem] ${soft}`}>
          <span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm bg-[rgb(176_204_242_/_18%)]" />
          {dictionary.home.phasesWeekend}
        </span>
      </figcaption>
    </figure>
  );
}

function StatusChip({ status, label }: { status: DisplayStatus; label: string }) {
  const tone = statusChip[status];
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.75rem] font-bold uppercase tracking-[0.04em]"
      style={{ color: tone.text, backgroundColor: tone.bg, borderColor: tone.border }}
    >
      <StatusIcon status={status} />
      {label}
    </span>
  );
}

/* ---------- Avancement ---------- */

function ProgressPanel({
  dictionary,
  phases,
  doneCount,
  fill,
}: {
  dictionary: Dictionary;
  phases: readonly PublishedRoadmapPhase[];
  doneCount: number;
  fill: number;
}) {
  const home = dictionary.home;
  const percent = Math.round(fill * 100);
  const current = phases.filter((phase) => isStageActive(phase.status));
  const next = phases.find((phase) => !isStageFilled(phase.status) && !isStageActive(phase.status));
  const allDone = doneCount === phases.length;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  return (
    <section
      aria-labelledby="home-progress"
      className="relative mt-8 overflow-hidden rounded-2xl border border-[rgb(90_130_190_/_30%)] bg-[linear-gradient(135deg,rgb(0_51_173_/_45%)_0%,rgb(10_22_52_/_92%)_55%)] px-5 py-6 shadow-[0_20px_50px_rgb(0_0_0_/_30%)] md:px-8 md:py-8"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[#F7D117] opacity-[0.07]" />

      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:gap-8">
        <div
          className="relative mx-auto size-36 shrink-0 md:mx-0"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={home.phasesProgressLabel}
        >
          <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id="progress-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#5b8cff" />
                <stop offset="55%" stopColor="#3cc8c8" />
                <stop offset="100%" stopColor="#F7D117" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r={radius} fill="none" stroke="rgb(176 204 242 / 14%)" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="url(#progress-ring)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - fill)}
              className="transition-[stroke-dashoffset] duration-700"
            />
          </svg>
          <p className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[2.25rem] font-bold leading-none tabular-nums text-white">
              {percent}
              <span className="text-[1.25rem]">%</span>
            </span>
          </p>
        </div>

        <div className="min-w-0 flex-1">
          <h3 id="home-progress" className="text-[1.375rem] font-bold leading-tight text-white md:text-[1.5rem]">
            {home.phasesProgressLabel}
          </h3>
          <p className={`mt-1 text-[1rem] ${soft}`}>
            <strong className="tabular-nums text-white">
              {doneCount} / {phases.length}
            </strong>{" "}
            {home.phasesDoneCount}
          </p>

          <div className="mt-4 flex flex-col gap-2">
            {allDone ? (
              <p className="inline-flex items-start gap-2 rounded-xl border border-[rgb(247_209_23_/_45%)] bg-[rgb(247_209_23_/_10%)] px-3.5 py-2 text-[0.9375rem] font-semibold text-[#ffe680]">
                <StarIcon className="mt-0.5 size-4 shrink-0" />
                {home.phasesAllDone}
              </p>
            ) : null}
            {current.map((phase) => (
              <p
                key={phase.key}
                className="inline-flex items-start gap-2 text-[0.9375rem] text-[#b6ecd4]"
              >
                <span aria-hidden="true" className="relative mt-1.5 inline-flex size-2.5 shrink-0">
                  <span className="absolute inset-0 rounded-full bg-[#3dcf8e] opacity-70 motion-safe:animate-ping" />
                  <span className="relative size-2.5 rounded-full bg-[#3dcf8e]" />
                </span>
                <span>
                  {home.phasesNow} : <strong className="text-white">{dictionary.phases[phase.key].title}</strong>
                </span>
              </p>
            ))}
            {next ? (
              <p className="inline-flex items-start gap-2 text-[0.9375rem] text-[#f6d48a]">
                <span aria-hidden="true" className="mt-px">→</span>
                <span>
                  {home.phasesNext} : <strong className="text-white">{dictionary.phases[next.key].title}</strong>{" "}
                  <span className={soft}>({dictionary.phases[next.key].when})</span>
                </span>
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Étapes reliées : terminé = coche, en cours = halo, à venir = contour */}
      <ol className="relative mt-8 grid grid-cols-7 gap-1">
        <span
          aria-hidden="true"
          className="absolute left-[7%] right-[7%] top-[1.125rem] h-1 rounded-full bg-[rgb(176_204_242_/_14%)]"
        />
        <span
          aria-hidden="true"
          className="absolute left-[7%] top-[1.125rem] h-1 rounded-full bg-[linear-gradient(90deg,#5b8cff,#3cc8c8,#a78bfa,#F7D117,#ff8a65,#f472b6,#ff5a6e)]"
          style={{ width: `${Math.max(0, Math.min(1, (doneCount - 0.5) / (phases.length - 1))) * 86}%` }}
        />
        {phases.map((phase, index) => {
          const color = phaseColor[phase.key];
          const status = calendarDisplayStatus(phase.status);
          const copy = dictionary.phases[phase.key];
          return (
            <li key={phase.key} className="relative flex flex-col items-center text-center">
              <a
                href={`#home-phase-${phase.key}`}
                className="group flex flex-col items-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b7cdff]"
                title={`${copy.title} · ${dictionary.timeline[status]}`}
              >
                <span
                  className={`relative inline-flex size-10 items-center justify-center rounded-full text-[0.9375rem] font-bold tabular-nums transition-transform duration-150 group-hover:scale-110 ${
                    status === "done" ? "text-[#0b1736]" : "text-white"
                  }`}
                  style={
                    status === "done"
                      ? { backgroundColor: color }
                      : status === "current"
                        ? {
                            backgroundColor: "#0b1736",
                            border: `3px solid ${color}`,
                            boxShadow: `0 0 0 4px color-mix(in srgb, ${color} 30%, transparent), 0 0 18px ${color}`,
                          }
                        : { backgroundColor: "#0b1736", border: `2px dashed ${color}` }
                  }
                >
                  {status === "done" ? (
                    <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m5 12 5 5 9-10" />
                    </svg>
                  ) : (
                    index + 1
                  )}
                  <span className="sr-only">
                    {" "}
                    {copy.title}, {dictionary.timeline[status]}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="mt-2 hidden text-[0.75rem] font-semibold leading-tight text-[#c5d0e2] md:line-clamp-2"
                >
                  {copy.title}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ---------- Icônes ---------- */

type IconProps = { className?: string; style?: CSSProperties };

function StatusIcon({ status }: { status: DisplayStatus }) {
  const common = {
    className: "size-3.5",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (status === "done") {
    return (
      <svg {...common}>
        <path d="m5 12 5 5 9-10" />
      </svg>
    );
  }

  if (status === "current") {
    return (
      <span aria-hidden="true" className="relative inline-flex size-2">
        <span className="absolute inset-0 rounded-full bg-current opacity-70 motion-safe:animate-ping" />
        <span className="relative size-2 rounded-full bg-current" />
      </span>
    );
  }

  if (status === "postponed") {
    return (
      <svg {...common}>
        <path d="M9 6v12M15 6v12" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l2.5 2" />
    </svg>
  );
}

function CalendarIcon({ className, style }: IconProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}

function StarIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="m12 2.5 2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8L12 2.5Z" />
    </svg>
  );
}
