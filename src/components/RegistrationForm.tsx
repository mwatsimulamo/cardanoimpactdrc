"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  blockTitle,
  bodyText,
  cardTitle,
  casePanel,
  fieldControl,
  fieldLabel,
  ghostButton,
  pageTitle,
  primaryLink,
  sectionLede,
  sectionTitle,
  textLink,
} from "@/components/classes";
import { MenuSectionScroll } from "@/components/MenuSectionScroll";
import { StatusMessage } from "@/components/StatusMessage";
import type { Dictionary } from "@/content/types";
import { OriginalImage } from "@/components/OriginalImage";
import { lumaEvents } from "@/lib/luma-events";
import { localePath, type Locale } from "@/lib/locales";
import {
  calendarDisplayStatus,
  statusTone,
  type RoadmapStatus,
} from "@/lib/program-roadmap";
import { registrationCardDefaults } from "@/lib/registration-card-images";
import {
  publicRegistrationState,
  type RegistrationAvailability,
} from "@/lib/registration-status";
import { sessionRecordings } from "@/lib/session-recordings";
import { submitTeamRegistration } from "@/lib/submit-team-registration";
import {
  emptyMember,
  emptyTeamDraft,
  hasTeamDraftErrors,
  MAX_TEAM_MEMBERS,
  MIN_TEAM_MEMBERS,
  validateTeamDraft,
  type MemberRole,
  type TeamDraft,
  type TeamDraftErrors,
} from "@/lib/team-registration";

export function RegistrationForm({
  locale,
  dictionary,
  availability,
  workshopImageSrc = registrationCardDefaults.workshop,
}: {
  locale: Locale;
  dictionary: Dictionary;
  availability: RegistrationAvailability;
  workshopImageSrc?: string;
}) {
  const fields = dictionary.registration.fields;
  const journey = dictionary.registration.journey;
  const teamForm = dictionary.registration.teamForm;
  const [draft, setDraft] = useState<TeamDraft>(emptyTeamDraft);
  const [errors, setErrors] = useState<TeamDraftErrors | null>(null);
  const [checked, setChecked] = useState(false);
  const [pending, setPending] = useState(false);
  const [accessCode, setAccessCode] = useState<string | null>(null);
  const [accessCodeCopied, setAccessCodeCopied] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<"recorded" | "duplicate_email" | "duplicate_name" | "error" | null>(
    null,
  );

  const messages = useMemo(
    () => ({
      required: fields.required,
      tooLong: teamForm.tooLong,
      memberCount: teamForm.memberCount,
      oneLeader: teamForm.oneLeader,
      maxDeputy: teamForm.maxDeputy,
      emailFormat: teamForm.emailFormat,
      emailUnique: teamForm.emailUnique,
    }),
    [fields.required, teamForm],
  );

  const registrationOpen = availability.teamsOpen;
  const workshopState = publicRegistrationState(availability.workshopStatus);
  const describedBy = registrationOpen ? "registration-window" : "registration-closed registration-window";
  const teamsHref = localePath(locale, "equipes");
  const leaderHref = localePath(locale, "equipe");

  function runCheck() {
    const next = validateTeamDraft(draft, messages);
    setErrors(next);
    setChecked(true);
    return next;
  }

  async function onSubmit() {
    setSubmitMessage(null);
    setAccessCode(null);
    const next = runCheck();
    if (hasTeamDraftErrors(next) || !registrationOpen || pending) {
      return;
    }

    setPending(true);
    try {
      const result = await submitTeamRegistration(draft, locale);
      if (result.status === "ok") {
        setAccessCode(result.accessCode ?? null);
        setAccessCodeCopied(false);
        setSubmitMessage("recorded");
        setDraft(emptyTeamDraft());
        setErrors(null);
        setChecked(false);
        return;
      }

      if (result.status === "invalid") {
        setErrors(validateTeamDraft(draft, messages));
        return;
      }

      setSubmitMessage(result.status === "duplicate_email" || result.status === "duplicate_name" ? result.status : "error");
    } catch {
      setSubmitMessage("error");
    } finally {
      setPending(false);
    }
  }

  const valid = checked && errors !== null && !hasTeamDraftErrors(errors);

  return (
    <>
      <MenuSectionScroll focusId="registration-lead" />
      <section aria-labelledby="registration-lead" className="space-y-10 md:space-y-12">
        <article className={`${casePanel} path-reveal text-center`}>
          <h1 id="registration-lead" className={`${pageTitle} scroll-mt-28`}>
            {dictionary.registration.title}
          </h1>
          <div className="mt-5 space-y-3">
            {journey.pathsIntro.map((paragraph) => (
              <p key={paragraph} className={sectionLede}>
                {paragraph}
              </p>
            ))}
          </div>
        </article>

        <div>
          <h2 id="registration-sessions" className={`${sectionTitle} scroll-mt-28 text-center`}>
            {journey.sessionsSectionTitle}
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <SessionCard
              kicker={journey.training.session1Title}
              title={journey.training.session1Topic}
              when={journey.training.session1When}
              cta={journey.training.session1ReplayCta}
              href={sessionRecordings.session1}
              newTab={dictionary.links.opensNewTab}
              mode="done"
              status="done"
              stateLabel={dictionary.registration.sessionsDone}
              imageSrc={registrationCardDefaults.session1}
            />
            <SessionCard
              kicker={journey.training.session2Title}
              title={journey.training.session2Topic}
              when={journey.training.session2When}
              cta={journey.training.session2ReplayCta}
              href={sessionRecordings.session2}
              newTab={dictionary.links.opensNewTab}
              mode="done"
              status="done"
              stateLabel={dictionary.registration.sessionsDone}
              imageSrc={registrationCardDefaults.session2}
            />
            <div id="registration-workshop" className="h-full scroll-mt-28">
              <SessionCard
                title={journey.workshop.sessionTitle}
                when={journey.workshop.when}
                cta={journey.workshop.cta}
                href={lumaEvents.workshop}
                newTab={dictionary.links.opensNewTab}
                mode={availability.workshopOpen ? "open" : "closed"}
                status={availability.workshopStatus}
                stateLabel={
                  workshopState === "open"
                    ? dictionary.registration.workshopOpen
                    : workshopState === "closed"
                      ? dictionary.registration.workshopClosed
                      : dictionary.registration.workshopUpcoming
                }
                imageSrc={workshopImageSrc}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mt-16 border-t border-line pt-12 md:mt-24" aria-labelledby="registration-form">
        <h2 id="registration-form" className={`${sectionTitle} scroll-mt-28 text-center`}>
          {journey.competitionSectionTitle}
        </h2>
        <article className={`${casePanel} path-reveal mt-6`}>
          <p className={sectionLede}>{journey.openToDrc}</p>
          {registrationOpen ? (
            <p
              id="registration-window"
              role="status"
              className="mx-auto mt-6 w-fit max-w-xl rounded-[2px] border border-success bg-success-surface px-5 py-3 text-center text-[0.9375rem] font-semibold leading-snug text-success md:text-base"
            >
              {dictionary.registration.periodOpen}
            </p>
          ) : (
            <p
              id="registration-closed"
              role="status"
              className="mx-auto mt-6 w-fit max-w-xl rounded-[2px] border border-danger bg-danger-surface px-5 py-3 text-center text-[0.9375rem] font-semibold leading-snug text-danger md:text-base"
            >
              {dictionary.registration.closed}
            </p>
          )}
          {registrationOpen ? (
            <p className={`mt-6 text-center ${bodyText}`}>
              {journey.competitionGuideBefore}
              <Link className={textLink} href={localePath(locale, "concours")}>
                {journey.competitionGuideLink}
              </Link>
              {journey.competitionGuideAfter}
            </p>
          ) : (
            <p className={`mt-6 text-center ${bodyText}`}>
              {journey.competitionClosedBefore}
              <Link className={textLink} href={teamsHref}>
                {journey.competitionClosedLink}
              </Link>
              {journey.competitionClosedAfter}
            </p>
          )}
        </article>
        <article
          className="path-reveal mt-4 rounded-xl border border-line border-l-[3px] border-l-brand bg-surface px-5 py-6 md:px-8 md:py-7"
          aria-label={journey.teamHowToTitle}
        >
          <ul className="mx-auto max-w-2xl space-y-4 text-left text-[0.9375rem] leading-[1.65] text-ink md:text-[1.0625rem] md:leading-[1.7]">
            <li className="flex gap-3.5">
              <span
                aria-hidden="true"
                className="mt-2 size-2.5 shrink-0 rounded-[2px] bg-brand"
              />
              <span>{journey.teamHowToLeader}</span>
            </li>
            <li className="flex gap-3.5">
              <span
                aria-hidden="true"
                className="mt-2 size-2.5 shrink-0 rounded-[2px] bg-brand"
              />
              <span>
                {journey.teamHowToCodeBefore}
                <Link className={textLink} href={leaderHref}>
                  {journey.teamHowToCodeLink}
                </Link>
                {journey.teamHowToCodeAfter}
              </span>
            </li>
            <li className="flex gap-3.5">
              <span
                aria-hidden="true"
                className="mt-2 size-2.5 shrink-0 rounded-[2px] bg-brand"
              />
              <span>{journey.teamHowToForum}</span>
            </li>
            <li className="flex gap-3.5">
              <span
                aria-hidden="true"
                className="mt-2 size-2.5 shrink-0 rounded-[2px] bg-brand"
              />
              <span>{dictionary.registration.review}</span>
            </li>
          </ul>
        </article>
        <div className="mt-6 space-y-3">
          {registrationOpen ? (
            <p id="registration-closed" className="sr-only">
              {dictionary.registration.teamsOpen}
            </p>
          ) : (
            <>
              <p id="registration-window" className={`text-center text-[0.9375rem] leading-[1.55] text-muted`}>
                {dictionary.registration.period}
              </p>
              <p className={`text-center text-[0.9375rem] leading-[1.55] text-muted`}>
                {dictionary.registration.closedHintBefore}
                <Link className={textLink} href={`${localePath(locale)}#newsletter`}>
                  {dictionary.registration.closedNewsletter}
                </Link>
                {dictionary.registration.closedHintMiddle}
                <Link className={textLink} href={localePath(locale, "contact")}>
                  {dictionary.registration.closedContact}
                </Link>
                {dictionary.registration.closedHintAfter}
              </p>
            </>
          )}
        </div>

        <form
          className="mt-8 space-y-6"
          aria-describedby={describedBy}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void onSubmit();
          }}
        >
          <section className="space-y-4 border border-line bg-canvas px-5 py-6 md:px-8">
            <h3 className={blockTitle}>{teamForm.teamInfo}</h3>
            <TextField
              id="team-name"
              label={teamForm.teamName}
              requiredLabel={fields.required}
              value={draft.name}
              error={errors?.name}
              onChange={(value) => setDraft((current) => ({ ...current, name: value }))}
            />
            <TextField
              id="team-city"
              label={teamForm.city}
              requiredLabel={fields.required}
              value={draft.city}
              error={errors?.city}
              onChange={(value) => setDraft((current) => ({ ...current, city: value }))}
            />
          </section>

          <section className="space-y-4 border border-line bg-canvas px-5 py-6 md:px-8">
            <h3 className={blockTitle}>{teamForm.members}</h3>
            <ul className="space-y-2.5 text-[0.9375rem] leading-[1.55] text-ink md:text-base md:leading-[1.6]">
              {teamForm.rules.map((rule) => (
                <li key={rule} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-2 size-2 shrink-0 rounded-[2px] bg-brand"
                  />
                  <span>{rule}</span>
                </li>
              ))}
              <li className="flex gap-3 text-muted">
                <span
                  aria-hidden="true"
                  className="mt-2 size-2 shrink-0 rounded-[2px] bg-brand"
                />
                <span>{teamForm.forumLater}</span>
              </li>
            </ul>
            {errors?.members ? (
              <p className="text-[0.9375rem] text-danger" role="alert">
                {errors.members}
              </p>
            ) : null}
            <ol className="space-y-6">
              {draft.members.map((member, index) => (
                <li key={index} className="border border-line px-4 py-5 md:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[0.9375rem] font-semibold text-ink">
                      {teamForm.memberLabel} {index + 1}
                    </p>
                    {draft.members.length > MIN_TEAM_MEMBERS ? (
                      <button
                        type="button"
                        className={ghostButton}
                        onClick={() =>
                          setDraft((current) => ({
                            ...current,
                            members: current.members.filter((_, memberIndex) => memberIndex !== index),
                          }))
                        }
                      >
                        {teamForm.removeMember}
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <TextField
                      id={`member-${index}-given`}
                      label={fields.givenName}
                      requiredLabel={fields.required}
                      autoComplete="given-name"
                      value={member.givenName}
                      error={errors?.memberFields[`${index}.givenName`]}
                      onChange={(value) => updateMember(setDraft, index, { givenName: value })}
                    />
                    <TextField
                      id={`member-${index}-family`}
                      label={fields.familyName}
                      requiredLabel={fields.required}
                      autoComplete="family-name"
                      value={member.familyName}
                      error={errors?.memberFields[`${index}.familyName`]}
                      onChange={(value) => updateMember(setDraft, index, { familyName: value })}
                    />
                    <TextField
                      id={`member-${index}-email`}
                      label={fields.email}
                      requiredLabel={fields.required}
                      autoComplete="email"
                      type="email"
                      value={member.email}
                      error={errors?.memberFields[`${index}.email`]}
                      onChange={(value) => updateMember(setDraft, index, { email: value })}
                    />
                    <div>
                      <label className={fieldLabel} htmlFor={`member-${index}-role`}>
                        {teamForm.role}
                        <span className="ml-2 font-normal text-muted">{fields.required}</span>
                      </label>
                      <select
                        id={`member-${index}-role`}
                        className={fieldControl}
                        value={member.role}
                        onChange={(event) =>
                          updateMember(setDraft, index, { role: event.target.value as MemberRole })
                        }
                      >
                        <option value="leader">{teamForm.roleLeader}</option>
                        <option value="deputy">{teamForm.roleDeputy}</option>
                        <option value="member">{teamForm.roleMember}</option>
                      </select>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            {draft.members.length < MAX_TEAM_MEMBERS ? (
              <button
                type="button"
                className={ghostButton}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    members: [...current.members, emptyMember("member")],
                  }))
                }
              >
                {teamForm.addMember}
              </button>
            ) : null}
          </section>

          {valid && submitMessage === null ? <StatusMessage tone="success">{teamForm.valid}</StatusMessage> : null}
          {submitMessage === "recorded" ? (
            <div className="space-y-5 rounded-xl border border-success bg-success-surface px-5 py-6 md:px-8 md:py-7">
              <p className="text-center text-[1.0625rem] font-semibold leading-snug text-success md:text-[1.125rem]">
                {teamForm.recorded}
              </p>
              {accessCode ? (
                <div className="mx-auto max-w-xl space-y-3 rounded-xl border border-success/40 bg-canvas/40 px-4 py-5 text-center md:px-6">
                  <p className="text-[0.9375rem] font-semibold text-ink">{teamForm.accessCodeTitle}</p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <p className="font-semibold tabular-nums tracking-[0.22em] text-[1.25rem] text-ink md:text-[1.375rem]">
                      {accessCode}
                    </p>
                    <button
                      type="button"
                      className="inline-flex min-h-11 items-center rounded-[2px] border border-line bg-white px-4 text-[0.9375rem] font-semibold text-action transition-colors duration-150 hover:bg-brand-hover hover:text-action focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      aria-live="polite"
                      onClick={() => {
                        void navigator.clipboard.writeText(accessCode).then(
                          () => setAccessCodeCopied(true),
                          () => setAccessCodeCopied(false),
                        );
                      }}
                    >
                      {accessCodeCopied ? teamForm.accessCodeCopied : teamForm.accessCodeCopy}
                    </button>
                  </div>
                  <p className="text-[0.9375rem] leading-[1.55] text-success">{teamForm.accessCodeMailed}</p>
                  <p className="text-[0.9375rem] leading-[1.55] text-muted">{teamForm.accessCodeKeep}</p>
                </div>
              ) : (
                <p className={`text-center ${bodyText}`}>{teamForm.accessCodeMissing}</p>
              )}
              <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:justify-center sm:gap-6">
                <Link className={textLink} href={teamsHref}>
                  {dictionary.home.statsLink}
                </Link>
                <Link className={textLink} href={leaderHref}>
                  {dictionary.workspace.workspaceLink}
                </Link>
              </div>
            </div>
          ) : null}
          {submitMessage === "duplicate_email" ? (
            <StatusMessage tone="danger">{teamForm.duplicateEmail}</StatusMessage>
          ) : null}
          {submitMessage === "duplicate_name" ? (
            <StatusMessage tone="danger">{teamForm.duplicateName}</StatusMessage>
          ) : null}
          {submitMessage === "error" ? <StatusMessage tone="danger">{teamForm.saveError}</StatusMessage> : null}

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              className="inline-flex min-h-12 w-auto max-sm:w-full items-center justify-center rounded-[2px] bg-white px-6 text-[0.9375rem] font-semibold text-action transition-colors duration-150 hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              onClick={() => {
                runCheck();
              }}
            >
              {teamForm.verify}
            </button>
            <button
              type="submit"
              disabled={!registrationOpen || pending}
              className={`${primaryLink} w-auto max-sm:w-full disabled:cursor-not-allowed disabled:opacity-70`}
            >
              {pending ? teamForm.submitting : dictionary.registration.submit}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

function updateMember(
  setDraft: React.Dispatch<React.SetStateAction<TeamDraft>>,
  index: number,
  patch: Partial<TeamDraft["members"][number]>,
) {
  setDraft((current) => ({
    ...current,
    members: current.members.map((member, memberIndex) =>
      memberIndex === index ? { ...member, ...patch } : member,
    ),
  }));
}

function TextField({
  id,
  label,
  requiredLabel,
  value,
  onChange,
  error,
  autoComplete = "off",
  type = "text",
}: {
  id: string;
  label: string;
  requiredLabel?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
  type?: string;
}) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label className={fieldLabel} htmlFor={id}>
        {label}
        {requiredLabel ? <span className="ml-2 font-normal text-muted">{requiredLabel}</span> : null}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={fieldControl}
      />
      {error ? (
        <p id={errorId} className="mt-2 text-[0.9375rem] text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SessionCard({
  kicker,
  title,
  when,
  cta,
  href,
  newTab,
  mode,
  status,
  stateLabel,
  imageSrc,
}: {
  kicker?: string;
  title: string;
  when: string;
  cta: string;
  href: string;
  newTab: string;
  mode: "open" | "closed" | "done";
  status: RoadmapStatus;
  stateLabel: string;
  imageSrc: string;
}) {
  const showAction = mode === "open" || mode === "done";
  const display = mode === "done" ? "done" : calendarDisplayStatus(status);
  const tone = statusTone[display];
  const mark = tone.mark;
  const ink = tone.ink;
  const card = tone.paintsCard ? tone.card : "rgb(10 22 52 / 86%)";

  return (
    <article
      className="path-reveal path-card flex h-full flex-col overflow-hidden rounded-xl border"
      style={{ borderColor: mark, backgroundColor: card }}
    >
      <div className="relative aspect-[2/1] overflow-hidden bg-surface">
        <OriginalImage src={imageSrc} alt="" className="h-full w-full object-cover object-center" />
        <div className="absolute inset-0 bg-brand-pressed/18" aria-hidden="true" />
      </div>
      <div className="flex flex-1 flex-col items-center gap-1 px-4 pb-3.5 pt-3 text-center md:px-5 md:pb-4 md:pt-3.5">
        {kicker ? (
          <p className="text-[0.75rem] font-semibold uppercase tracking-[0.08em]" style={{ color: ink }}>
            {kicker}
          </p>
        ) : null}
        <h2 className={`${cardTitle} text-balance`}>{title}</h2>
        <p className="text-[0.9375rem] font-semibold leading-snug text-ink">{when}</p>
        <p
          className="inline-flex items-center justify-center gap-1.5 text-[0.75rem] font-semibold uppercase tracking-[0.04em]"
          style={{ color: ink }}
        >
          <span
            aria-hidden="true"
            className="inline-block size-2 shrink-0 rounded-[1px]"
            style={{ backgroundColor: mark }}
          />
          {stateLabel}
        </p>
        {showAction ? (
          <div className="mt-auto flex w-full justify-center pt-2">
            <a
              className="inline-flex min-h-10 w-full items-center justify-center rounded-[2px] bg-action px-4 text-[0.875rem] font-semibold leading-none text-white transition-colors duration-150 hover:bg-action-hover active:bg-action-pressed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {cta}
              <span className="sr-only"> ({newTab})</span>
            </a>
          </div>
        ) : (
          <div className="mt-auto" aria-hidden="true" />
        )}
      </div>
    </article>
  );
}
