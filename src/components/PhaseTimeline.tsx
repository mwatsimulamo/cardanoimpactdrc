import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { sectionTitle } from "@/components/classes";
import { PhaseTodayMarker } from "@/components/PhaseTodayMarker";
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
  type RoadmapStatus,
} from "@/lib/program-roadmap";

/*
 * Calendrier de l'accueil, en forme d'affiche :
 * 1. une frise jour par jour (13 nov. → 18 déc.) avec une barre par étape ;
 * 2. une carte cadrée par étape, le grand final en bannière ;
 * 3. l'avancement, segmenté étape par étape.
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
  const steps = phases.filter((phase) => phase.key !== "closing");
  const finale = phases.find((phase) => phase.key === "closing");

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

      <ol className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {steps.map((phase) => (
          <PhaseCard key={phase.key} locale={locale} dictionary={dictionary} phase={phase} index={phases.indexOf(phase)} />
        ))}
        {finale ? (
          <FinaleCard locale={locale} dictionary={dictionary} phase={finale} index={phases.indexOf(finale)} />
        ) : null}
      </ol>

      <div className="mt-10 rounded-2xl border border-[rgb(90_130_190_/_30%)] bg-[rgb(10_22_52_/_86%)] px-5 py-5 md:px-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className={`text-[1rem] font-semibold ${ink}`}>{home.phasesProgressLabel}</p>
          <p className={`text-[0.9375rem] ${soft}`}>
            <strong className="tabular-nums text-white">
              {doneCount} / {phases.length}
            </strong>{" "}
            {home.phasesDoneCount} ·{" "}
            <strong className="tabular-nums text-[#b7cdff]">{Math.round(fill * 100)}&nbsp;%</strong>
          </p>
        </div>
        <div
          className="mt-4 flex h-3 w-full gap-1"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(fill * 100)}
          aria-label={home.phasesProgressLabel}
        >
          {phases.map((phase) => {
            const filled = isStageFilled(phase.status);
            const active = isStageActive(phase.status);
            return (
              <span
                key={phase.key}
                className="relative h-full flex-1 overflow-hidden rounded-full bg-[rgb(176_204_242_/_14%)]"
                title={dictionary.phases[phase.key].title}
              >
                <span
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    width: filled ? "100%" : active ? "55%" : "0%",
                    backgroundColor: phaseColor[phase.key],
                  }}
                />
              </span>
            );
          })}
        </div>
      </div>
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
  const row = "grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 lg:grid-cols-[15rem_minmax(0,1fr)]";

  return (
    <figure
      className="mt-8 overflow-hidden rounded-2xl border border-[rgb(90_130_190_/_30%)] bg-[linear-gradient(180deg,rgb(12_28_68_/_92%),rgb(8_18_44_/_92%))] px-3 py-5 shadow-[0_20px_50px_rgb(0_0_0_/_35%)] sm:px-5 md:px-7 md:py-7"
      aria-label={dictionary.home.phasesRange}
    >
      {/* Mois */}
      <div className={row}>
        <span />
        <div className="grid" style={columns}>
          {months.map((month) => (
            <p
              key={month.label}
              className="border-l-2 border-[#F7D117] pl-2 text-[0.8125rem] font-bold uppercase tracking-[0.06em] text-[#F7D117] first-letter:uppercase md:text-[0.875rem]"
              style={{ gridColumn: `${month.start + 1} / span ${month.length}` }}
            >
              {month.label}
            </p>
          ))}
        </div>
      </div>

      {/* Jours */}
      <div className={`${row} mt-2`}>
        <span />
        <div className="grid" style={columns} aria-hidden="true">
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
      </div>

      {/* Couloirs */}
      <div className={`${row} mt-1`}>
        <ol className="space-y-2">
          {phases.map((phase, index) => (
            <li key={phase.key} className="flex h-9 items-center gap-2.5">
              <span
                className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-[0.8125rem] font-bold tabular-nums text-[#0b1736]"
                style={{ backgroundColor: phaseColor[phase.key] }}
              >
                {index + 1}
              </span>
              <span className={`hidden min-w-0 text-[0.875rem] font-semibold leading-tight lg:line-clamp-2 ${ink}`}>
                {dictionary.phases[phase.key].title}
              </span>
            </li>
          ))}
        </ol>

        <div className="relative">
          {/* Fond : week-ends grisés */}
          <div className="pointer-events-none absolute inset-0 grid" style={columns} aria-hidden="true">
            {days.map((day) => (
              <span
                key={day.iso}
                className={`${day.weekend ? "bg-[rgb(176_204_242_/_7%)]" : ""} ${
                  day.monthStart && day.iso !== programCalendarSpan.start ? "border-l border-dashed border-[#F7D117]/40" : ""
                }`}
              />
            ))}
          </div>

          <ol className="relative space-y-2">
            {phases.map((phase) => {
              const status = calendarDisplayStatus(phase.status);
              const color = phaseColor[phase.key];
              const offset = inclusiveDayCount(programCalendarSpan.start, phase.plannedStart) - 1;
              const length = inclusiveDayCount(phase.plannedStart, phase.plannedEnd);
              const copy = dictionary.phases[phase.key];
              const dayLabel = length === 1 ? dictionary.home.phaseDay : dictionary.home.phaseDays;
              return (
                <li key={phase.key} className="grid h-9 items-center" style={columns}>
                  <span
                    className="flex h-7 min-w-2 items-center justify-center overflow-hidden rounded-md text-[0.75rem] font-bold text-[#0b1736]"
                    style={{ gridColumn: `${offset + 1} / span ${length}`, ...barStyle(status, color) }}
                    title={`${copy.title} · ${copy.when} · ${dictionary.timeline[status]}`}
                  >
                    <span className="sr-only">
                      {copy.title}, {copy.when}, {dictionary.timeline[status]}
                    </span>
                    {phase.key === "closing" ? (
                      <StarIcon className="size-4 shrink-0 text-white drop-shadow" />
                    ) : length >= 5 ? (
                      <span
                        aria-hidden="true"
                        className="hidden rounded bg-white/85 px-1.5 py-px tabular-nums leading-tight sm:inline"
                      >
                        {length} {dayLabel}
                      </span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ol>

          <PhaseTodayMarker
            start={programCalendarSpan.start}
            totalDays={totalDays}
            label={dictionary.home.phasesToday}
          />
        </div>
      </div>

      {/* Légende */}
      <figcaption className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[rgb(90_130_190_/_25%)] pt-4">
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

/* ---------- Cartes ---------- */

function StatusChip({ status, label }: { status: DisplayStatus; label: string }) {
  const tone = statusChip[status];
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.75rem] font-bold uppercase tracking-[0.04em]"
      style={{ color: tone.text, backgroundColor: tone.bg, borderColor: tone.border }}
    >
      <StatusIcon status={status} />
      {label}
    </span>
  );
}

function PhaseCard({
  locale,
  dictionary,
  phase,
  index,
}: {
  locale: Locale;
  dictionary: Dictionary;
  phase: PublishedRoadmapPhase;
  index: number;
}) {
  const copy = dictionary.phases[phase.key];
  const color = phaseColor[phase.key];
  const status = calendarDisplayStatus(phase.status);
  const days = inclusiveDayCount(phase.plannedStart, phase.plannedEnd);
  const dayLabel = days === 1 ? dictionary.home.phaseDay : dictionary.home.phaseDays;
  const active = status === "current";

  return (
    <li id={`home-phase-${phase.key}`} className="scroll-mt-28">
      <Link
        href={phaseTargetHref(locale, phase.key)}
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-[rgb(10_22_52_/_90%)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b7cdff] ${
          active ? "border-[#3dcf8e] shadow-[0_0_0_3px_rgb(61_207_142_/_25%)]" : "border-[rgb(90_130_190_/_30%)]"
        }`}
        style={{ ["--accent" as string]: color }}
      >
        <span aria-hidden="true" className="h-1.5 w-full" style={{ backgroundColor: color }} />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full opacity-[0.12] blur-sm transition-opacity duration-200 group-hover:opacity-25"
          style={{ backgroundColor: color }}
        />
        <div className="relative flex flex-1 flex-col px-5 pb-5 pt-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-[1.125rem] font-bold tabular-nums text-[#0b1736]"
              style={{ backgroundColor: color }}
            >
              {index + 1}
            </span>
            <span className={`text-[0.8125rem] font-semibold uppercase tracking-[0.06em] ${soft}`}>
              {dictionary.home.phasesStepLabel} {index + 1}
            </span>
            <span className="ml-auto">
              <StatusChip status={status} label={dictionary.timeline[status]} />
            </span>
          </div>

          <h3 className={`mt-4 text-[1.1875rem] font-semibold leading-[1.3] text-pretty md:text-[1.25rem] ${ink}`}>
            {copy.title}
          </h3>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="inline-flex items-center gap-2 text-[0.9375rem] font-medium text-[#dfe8ff]">
              <CalendarIcon className="size-4 shrink-0" style={{ color }} />
              <time dateTime={phase.plannedStart}>{copy.when}</time>
            </p>
            <span className="rounded-md bg-[rgb(176_204_242_/_12%)] px-2 py-0.5 text-[0.8125rem] font-semibold tabular-nums text-[#dfe8ff]">
              {days} {dayLabel}
            </span>
          </div>

          {isRegistrationStage(phase.key) ? (
            <p className={`mt-3 text-[0.9375rem] leading-[1.5] ${soft}`}>{registrationHint(dictionary, phase.status)}</p>
          ) : null}

          <span
            className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[0.9375rem] font-semibold"
            style={{ color }}
          >
            {dictionary.home.phasesCardCta}
            <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-1">
              →
            </span>
          </span>
        </div>
      </Link>
    </li>
  );
}

function FinaleCard({
  locale,
  dictionary,
  phase,
  index,
}: {
  locale: Locale;
  dictionary: Dictionary;
  phase: PublishedRoadmapPhase;
  index: number;
}) {
  const copy = dictionary.phases[phase.key];
  const status = calendarDisplayStatus(phase.status);

  return (
    <li id={`home-phase-${phase.key}`} className="scroll-mt-28 md:col-span-2 xl:col-span-3">
      <Link
        href={phaseTargetHref(locale, phase.key)}
        className={`group relative flex flex-col gap-5 overflow-hidden rounded-2xl border bg-[linear-gradient(120deg,#0033AD_0%,#00268a_55%,#0b1736_100%)] px-5 py-6 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7D117] md:flex-row md:items-center md:gap-7 md:px-8 ${
          status === "current" ? "border-[#3dcf8e] shadow-[0_0_0_3px_rgb(61_207_142_/_25%)]" : "border-[#2454D6]"
        }`}
      >
        <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-[#F7D117] opacity-15" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-20 right-40 size-40 rounded-full bg-[#CE1126] opacity-20" />

        <span className="relative inline-flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#F7D117] text-[#0033AD] shadow-[0_10px_24px_rgb(0_0_0_/_30%)]">
          <TrophyIcon className="size-8" />
        </span>

        <div className="relative min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[#F7D117] px-3 py-0.5 text-[0.75rem] font-bold uppercase tracking-[0.06em] text-[#0033AD]">
              {dictionary.home.phasesFinale} · {dictionary.home.phasesStepLabel} {index + 1}
            </span>
            <StatusChip status={status} label={dictionary.timeline[status]} />
          </div>
          <h3 className="mt-3 text-[1.375rem] font-bold leading-[1.25] text-white text-pretty md:text-[1.625rem]">
            {copy.title}
          </h3>
          <p className="mt-2 inline-flex items-center gap-2 text-[1rem] font-semibold text-[#F7D117]">
            <CalendarIcon className="size-4 shrink-0" />
            <time dateTime={phase.plannedStart}>{copy.when}</time>
          </p>
        </div>

        <span className="relative inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-5 text-[0.9375rem] font-semibold text-[#0033AD] transition-colors group-hover:bg-[#F7D117]">
          {dictionary.home.phasesCardCta}
          <span aria-hidden="true">→</span>
        </span>

        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1.5 bg-[linear-gradient(90deg,#0033AD_0_55%,#F7D117_55%_82%,#CE1126_82%_100%)]"
        />
      </Link>
    </li>
  );
}

function isRegistrationStage(key: PhaseKey): boolean {
  return key === "sessions_signup" || key === "workshop_signup" || key === "teams";
}

function registrationHint(dictionary: Dictionary, status: RoadmapStatus): string {
  if (status === "open") {
    return dictionary.registrationState.open;
  }

  if (status === "closed" || status === "done") {
    return dictionary.registrationState.closed;
  }

  return dictionary.registrationState.upcoming;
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

function TrophyIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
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
