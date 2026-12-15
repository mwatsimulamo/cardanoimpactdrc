"use client";

import { useMemo, useState } from "react";
import {
  blockTitle,
  bodyText,
  justifiedText,
  fieldLabel,
  pageTitle,
  supportText,
} from "@/components/classes";
import { ForumGuideVideo } from "@/components/ForumGuideVideo";
import { StatusMessage } from "@/components/StatusMessage";
import type { Dictionary } from "@/content/types";
import { articleWindow } from "@/lib/article-window";
import { ARTICLE_SUMMARY_MAX } from "@/lib/forum-links";
import {
  addLeaderMemberAction,
  removeLeaderMemberAction,
  renameLeaderTeamAction,
  saveLeaderForumAction,
  signOutLeaderAction,
  submitLeaderArticleAction,
  verifyLeaderAccessAction,
} from "@/lib/leader-actions";
import type { ArticleStatus, LeaderTeam } from "@/lib/leader-types";
import { localePath, type Locale } from "@/lib/locales";
import {
  MAX_TEAM_MEMBERS,
  MIN_TEAM_MEMBERS,
  TEAM_NAME_MAX,
  type MemberRole,
} from "@/lib/team-registration";

type Panel = "dashboard" | "members" | "article";
type Notice = "forum" | "article" | "memberAdded" | "memberRemoved" | "name";
type ErrorKind =
  | "access"
  | "code"
  | "forum"
  | "article"
  | "closed"
  | "workspaceLocked"
  | "membersClosed"
  | "memberDuplicate"
  | "memberLimit"
  | "memberInvalid"
  | "nameInvalid"
  | "nameDuplicate"
  | "generic";

type NewMemberDraft = {
  givenName: string;
  familyName: string;
  email: string;
  role: "deputy" | "member";
};

const emptyNewMember = (): NewMemberDraft => ({
  givenName: "",
  familyName: "",
  email: "",
  role: "member",
});

/** Palette marque déjà utilisée sur les fiches équipes (PublicTeamsBoard). */
const BLUE = "#0033AD";
const YELLOW = "#F7D117";
const RED = "#CE1126";

const shell =
  "overflow-hidden rounded-2xl border border-[#2454D6] bg-[#0033AD] shadow-[0_14px_32px_rgb(0_51_173_/_28%)]";
const softPanel = "rounded-2xl border border-[#2454D6]/60 bg-[rgb(18_36_74_/_72%)]";
const namePlate = "rounded-2xl bg-[#F7D117] px-5 py-4 text-[#0033AD]";
const softField =
  "mt-2 min-h-12 w-full rounded-xl border border-[#2454D6]/55 bg-[rgb(10_22_52_/_78%)] px-3 py-3 text-base text-ink placeholder:text-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7D117] disabled:cursor-not-allowed disabled:text-muted";
const softPrimary =
  "inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#F7D117] px-6 text-[0.9375rem] font-semibold text-[#0033AD] transition-colors duration-150 hover:bg-[#ffe45a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7D117] disabled:cursor-not-allowed disabled:opacity-60 md:w-auto";
const softSecondary =
  "inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-[#B7CDFF]/45 bg-[rgb(18_36_74_/_80%)] px-6 text-[0.9375rem] font-semibold text-ink transition-colors duration-150 hover:bg-[rgb(36_84_214_/_35%)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7CDFF] md:w-auto";
const softGhost =
  "inline-flex min-h-12 w-full items-center justify-center rounded-xl px-6 text-[0.9375rem] font-semibold text-[#B7CDFF] transition-colors duration-150 hover:bg-[rgb(18_36_74_/_70%)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7CDFF] md:w-auto";
const navIdle =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-[#B7CDFF]/35 bg-[rgb(18_36_74_/_70%)] px-5 text-[0.9375rem] font-semibold text-ink transition-colors duration-150 hover:border-[#F7D117]/70 hover:bg-[rgb(36_84_214_/_30%)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7D117]";
const navActive =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-[#F7D117] px-5 text-[0.9375rem] font-semibold text-[#0033AD] transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7D117]";

export function LeaderWorkspace({
  locale,
  dictionary,
  initialTeam,
  membersEditable,
  workspaceEditable,
}: {
  locale: Locale;
  dictionary: Dictionary;
  initialTeam: LeaderTeam | null;
  membersEditable: boolean;
  workspaceEditable: boolean;
}) {
  const copy = dictionary.workspace;
  const teamForm = dictionary.registration.teamForm;
  const [team, setTeam] = useState<LeaderTeam | null>(initialTeam);
  const [panel, setPanel] = useState<Panel>("dashboard");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [error, setError] = useState<ErrorKind | null>(null);
  const [newMember, setNewMember] = useState<NewMemberDraft>(emptyNewMember);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [teamNameDraft, setTeamNameDraft] = useState(initialTeam?.name ?? "");

  const missing = useMemo(() => {
    if (team === null) {
      return { forum: 0, article: false };
    }

    return {
      forum: team.members.filter((member) => member.forumUsername.length === 0).length,
      article:
        team.articleStatus === "not_submitted" ||
        team.articleTitle.trim().length === 0 ||
        team.articleSummary.trim().length === 0 ||
        team.articleUrl.trim().length === 0,
    };
  }, [team]);

  const ready = missing.forum === 0 && !missing.article;
  const canAdd = membersEditable && team !== null && team.members.length < MAX_TEAM_MEMBERS;
  const canRemove = membersEditable && team !== null && team.members.length > MIN_TEAM_MEMBERS;
  const hasDeputy = team?.members.some((member) => member.role === "deputy") ?? false;

  const nav: { id: Panel; label: string }[] = [
    { id: "dashboard", label: copy.navDashboard },
    { id: "members", label: copy.navMembers },
    { id: "article", label: copy.navArticle },
  ];

  async function onVerifyAccess() {
    setError(null);
    setPending(true);
    try {
      const result = await verifyLeaderAccessAction(code);
      if (result.status === "ok") {
        setTeam(result.team);
        setTeamNameDraft(result.team.name);
        setPanel("dashboard");
        setCode("");
        return;
      }

      setError(result.status === "invalid" ? "code" : "generic");
    } catch {
      setError("generic");
    } finally {
      setPending(false);
    }
  }

  async function onSignOut() {
    setPending(true);
    try {
      await signOutLeaderAction();
    } finally {
      setTeam(null);
      setPanel("dashboard");
      setNotice(null);
      setError(null);
      setCode("");
      setPending(false);
    }
  }

  async function onSaveForum() {
    if (team === null) {
      return;
    }

    setError(null);
    setNotice(null);
    setPending(true);
    try {
      const result = await saveLeaderForumAction(
        team.members.map((member) => ({
          memberId: member.id,
          forumUsername: member.forumUsername,
        })),
      );
      if (result.status === "ok") {
        setTeam(result.team);
        setNotice("forum");
        return;
      }

      if (result.status === "closed") {
        setError("workspaceLocked");
        return;
      }

      setError(result.status === "invalid" ? "forum" : "generic");
    } catch {
      setError("generic");
    } finally {
      setPending(false);
    }
  }

  async function onSaveTeamName() {
    setError(null);
    setNotice(null);
    setPending(true);
    try {
      const result = await renameLeaderTeamAction(teamNameDraft);
      if (result.status === "ok") {
        setTeam(result.team);
        setTeamNameDraft(result.team.name);
        setNotice("name");
        return;
      }

      if (result.status === "duplicate") {
        setError("nameDuplicate");
        return;
      }

      if (result.status === "closed") {
        setError("workspaceLocked");
        return;
      }

      setError(result.status === "invalid" ? "nameInvalid" : "generic");
    } catch {
      setError("generic");
    } finally {
      setPending(false);
    }
  }

  async function onAddMember() {
    setError(null);
    setNotice(null);
    setPending(true);
    try {
      const result = await addLeaderMemberAction(newMember);
      if (result.status === "ok") {
        setTeam(result.team);
        setNewMember(emptyNewMember());
        setNotice("memberAdded");
        return;
      }

      if (result.status === "closed") {
        setError(workspaceEditable ? "membersClosed" : "workspaceLocked");
        return;
      }

      if (result.status === "duplicate") {
        setError("memberDuplicate");
        return;
      }

      if (result.status === "limit") {
        setError("memberLimit");
        return;
      }

      setError(result.status === "invalid" ? "memberInvalid" : "generic");
    } catch {
      setError("generic");
    } finally {
      setPending(false);
    }
  }

  async function onRemoveMember(memberId: string) {
    setError(null);
    setNotice(null);
    setPending(true);
    try {
      const result = await removeLeaderMemberAction(memberId);
      if (result.status === "ok") {
        setTeam(result.team);
        setConfirmRemoveId(null);
        setNotice("memberRemoved");
        return;
      }

      if (result.status === "closed") {
        setError(workspaceEditable ? "membersClosed" : "workspaceLocked");
        return;
      }

      if (result.status === "limit") {
        setError("memberLimit");
        return;
      }

      setError(result.status === "invalid" ? "memberInvalid" : "generic");
    } catch {
      setError("generic");
    } finally {
      setPending(false);
    }
  }

  async function onSubmitArticle() {
    if (team === null) {
      return;
    }

    setError(null);
    setNotice(null);
    setPending(true);
    try {
      const result = await submitLeaderArticleAction(
        team.articleTitle,
        team.articleSummary,
        team.articleUrl,
      );
      if (result.status === "ok") {
        setTeam(result.team);
        setNotice("article");
        return;
      }

      if (result.status === "closed") {
        setError(workspaceEditable ? "closed" : "workspaceLocked");
        return;
      }

      setError(result.status === "invalid" ? "article" : "generic");
    } catch {
      setError("generic");
    } finally {
      setPending(false);
    }
  }

  function patchMember(memberId: string, patch: Partial<LeaderTeam["members"][number]>) {
    setTeam((current) => {
      if (current === null) {
        return current;
      }

      return {
        ...current,
        members: current.members.map((member) => (member.id === memberId ? { ...member, ...patch } : member)),
      };
    });
  }

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <div
          className="inline-flex h-2 w-16 rounded-full"
          style={{ background: `linear-gradient(90deg, ${RED} 0 28%, ${YELLOW} 28% 64%, ${BLUE} 64% 100%)` }}
          aria-hidden
        />
        <h1 className={pageTitle}>{copy.accessTitle}</h1>
        <p className={`mt-3 ${justifiedText}`}>{copy.accessLede}</p>
        <p className={`mt-3 ${justifiedText}`}>{copy.accessNeedCode}</p>
      </header>

      {notice === "forum" ? <StatusMessage tone="success">{copy.forumSaved}</StatusMessage> : null}
      {notice === "article" ? <StatusMessage tone="success">{copy.articleSaved}</StatusMessage> : null}
      {notice === "name" ? <StatusMessage tone="success">{copy.nameSaved}</StatusMessage> : null}
      {notice === "memberAdded" ? <StatusMessage tone="success">{copy.memberAdded}</StatusMessage> : null}
      {notice === "memberRemoved" ? <StatusMessage tone="success">{copy.memberRemoved}</StatusMessage> : null}
      {error === "access" ? <StatusMessage tone="danger">{copy.accessError}</StatusMessage> : null}
      {error === "code" ? <StatusMessage tone="danger">{copy.accessCodeError}</StatusMessage> : null}
      {error === "forum" ? <StatusMessage tone="danger">{copy.forumInvalid}</StatusMessage> : null}
      {error === "article" ? <StatusMessage tone="danger">{copy.articleInvalid}</StatusMessage> : null}
      {error === "closed" ? <StatusMessage tone="warning">{copy.articleClosed}</StatusMessage> : null}
      {error === "workspaceLocked" ? <StatusMessage tone="warning">{copy.workspaceLocked}</StatusMessage> : null}
      {error === "membersClosed" ? <StatusMessage tone="warning">{copy.membersEditClosed}</StatusMessage> : null}
      {error === "nameInvalid" ? <StatusMessage tone="danger">{copy.nameInvalid}</StatusMessage> : null}
      {error === "nameDuplicate" ? <StatusMessage tone="danger">{copy.nameDuplicate}</StatusMessage> : null}
      {error === "memberDuplicate" ? <StatusMessage tone="danger">{copy.memberDuplicate}</StatusMessage> : null}
      {error === "memberLimit" ? <StatusMessage tone="warning">{copy.memberLimit}</StatusMessage> : null}
      {error === "memberInvalid" ? <StatusMessage tone="danger">{copy.memberInvalid}</StatusMessage> : null}
      {error === "generic" ? <StatusMessage tone="danger">{copy.error}</StatusMessage> : null}

      {team === null ? (
        <section className={`${shell} px-5 py-7 md:px-8`}>
          <form
            className="space-y-5"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void onVerifyAccess();
            }}
          >
            <div>
              <label className={fieldLabel} htmlFor="leader-code">
                {copy.accessCode}
              </label>
              <input
                id="leader-code"
                autoCapitalize="characters"
                autoComplete="one-time-code"
                spellCheck={false}
                required
                className={softField}
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />
            </div>
            <button type="submit" className={softPrimary} disabled={pending}>
              {copy.accessVerify}
            </button>
          </form>
        </section>
      ) : (
        <>
          <nav aria-label={copy.accessTitle} className="flex flex-wrap gap-2">
            {nav.map((item) => (
              <button
                key={item.id}
                type="button"
                className={panel === item.id ? navActive : navIdle}
                onClick={() => setPanel(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {!workspaceEditable ? (
            <StatusMessage tone="warning">{copy.workspaceLocked}</StatusMessage>
          ) : null}

          {panel === "dashboard" ? (
            <section className={`${shell} space-y-6 px-5 py-7 md:px-8`}>
              <div className={namePlate}>
                <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.06em]">{copy.teamName}</p>
                <h2
                  className="mt-1 truncate text-[1.5rem] font-semibold leading-tight md:text-[1.75rem]"
                  title={team.name}
                >
                  {team.name}
                </h2>
              </div>

              {workspaceEditable ? (
                <div className={`${softPanel} space-y-3 px-4 py-4`}>
                  <label className={fieldLabel} htmlFor="leader-team-name">
                    {copy.teamName}
                  </label>
                  <input
                    id="leader-team-name"
                    className={softField}
                    maxLength={TEAM_NAME_MAX}
                    value={teamNameDraft}
                    onChange={(event) => setTeamNameDraft(event.target.value)}
                  />
                  <button type="button" className={softPrimary} disabled={pending} onClick={() => void onSaveTeamName()}>
                    {copy.saveName}
                  </button>
                </div>
              ) : null}

              <p className={`${bodyText} text-white/90`}>{copy.dashboardLede}</p>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className={`${softPanel} px-4 py-4`}>
                  <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.05em] text-[#B7CDFF]">
                    {copy.membersTitle}
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-ink">{team.members.length}</p>
                </div>
                <div className={`${softPanel} px-4 py-4`}>
                  <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.05em] text-[#B7CDFF]">
                    {copy.statusLabel}
                  </p>
                  <p className="mt-2 text-lg font-semibold text-ink">{statusLabel(copy, team.status)}</p>
                </div>
                <div className={`${softPanel} px-4 py-4`}>
                  <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.05em] text-[#B7CDFF]">
                    {copy.missingTitle}
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-ink">
                    {ready ? (
                      <span className="text-[#B6ECD4]">0</span>
                    ) : (
                      <span style={{ color: YELLOW }}>
                        {missing.forum + (missing.article ? 1 : 0)}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className={`${softPanel} space-y-3 px-4 py-4`}>
                <h3 className={`${blockTitle} text-white`}>{copy.missingTitle}</h3>
                <ul className={`space-y-2 ${bodyText}`}>
                  {missing.forum > 0 ? (
                    <li className="flex items-start gap-3">
                      <span
                        className="mt-1.5 inline-block size-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: RED }}
                        aria-hidden
                      />
                      <span>
                        {copy.missingForum}: {missing.forum}
                      </span>
                    </li>
                  ) : null}
                  {missing.article ? (
                    <li className="flex items-start gap-3">
                      <span
                        className="mt-1.5 inline-block size-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: YELLOW }}
                        aria-hidden
                      />
                      <span>{copy.missingArticle}</span>
                    </li>
                  ) : null}
                  {ready ? (
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 inline-block size-2.5 shrink-0 rounded-sm bg-[#B6ECD4]" aria-hidden />
                      <span className="text-[#B6ECD4]">{copy.complete}</span>
                    </li>
                  ) : null}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3">
                <button type="button" className={softPrimary} onClick={() => setPanel("members")}>
                  {copy.openMembers}
                </button>
                <button type="button" className={softSecondary} onClick={() => setPanel("article")}>
                  {copy.openArticle}
                </button>
              </div>
            </section>
          ) : null}

          {panel === "members" ? (
            <section className={`${shell} space-y-5 px-5 py-7 md:px-8`}>
              <div className={namePlate}>
                <h2 className="text-[1.35rem] font-semibold leading-tight md:text-[1.5rem]">{copy.membersTitle}</h2>
                <p className="mt-1 text-[0.9375rem] font-semibold">
                  {team.members.length}/{MAX_TEAM_MEMBERS}
                </p>
              </div>
              <p className={`${bodyText} text-white/90`}>
                {workspaceEditable ? copy.membersForumLede : copy.workspaceLockedRead}
              </p>
              {workspaceEditable ? (
                membersEditable ? (
                  <p className={`${supportText} text-[#B7CDFF]`}>{copy.membersSizeNote}</p>
                ) : (
                  <p className={`${supportText} text-[#F7D117]`}>{copy.membersEditClosed}</p>
                )
              ) : null}
              <p className={`${supportText} text-[#B7CDFF]`}>{copy.membersPrivateNote}</p>
              <ForumGuideVideo
                title={copy.forumVideoTitle}
                openLabel={copy.forumVideoOpen}
                newTabLabel={dictionary.links.opensNewTab}
                tone="dark"
              />
              <ul className="space-y-4">
                {team.members.map((member) => (
                  <li key={member.id} className={`${softPanel} space-y-4 px-4 py-4`}>
                    <p className={bodyText}>
                      <span className="font-semibold text-ink">{copy.memberName} :</span>{" "}
                      {member.givenName} {member.familyName}
                      <span className="ml-2 rounded-full bg-[#F7D117]/15 px-2.5 py-0.5 text-[0.75rem] font-semibold text-[#F7D117]">
                        {roleLabel(teamForm, member.role)}
                      </span>
                    </p>
                    <p className={bodyText}>
                      <span className="font-semibold text-ink">{copy.memberEmail} :</span> {member.email}
                    </p>
                    <div>
                      <label className={fieldLabel} htmlFor={`forum-user-${member.id}`}>
                        {copy.forumUsername} :
                      </label>
                      <input
                        id={`forum-user-${member.id}`}
                        className={softField}
                        required
                        autoComplete="username"
                        spellCheck={false}
                        readOnly={!workspaceEditable}
                        disabled={!workspaceEditable}
                        value={member.forumUsername}
                        onChange={(event) => patchMember(member.id, { forumUsername: event.target.value })}
                      />
                    </div>
                    {member.role !== "leader" && canRemove ? (
                      <div className="flex flex-wrap gap-2">
                        {confirmRemoveId === member.id ? (
                          <>
                            <button
                              type="button"
                              className={softPrimary}
                              disabled={pending}
                              onClick={() => void onRemoveMember(member.id)}
                            >
                              {copy.removeMemberConfirm}
                            </button>
                            <button
                              type="button"
                              className={softSecondary}
                              disabled={pending}
                              onClick={() => setConfirmRemoveId(null)}
                            >
                              {copy.cancel}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className={softGhost}
                            disabled={pending}
                            onClick={() => setConfirmRemoveId(member.id)}
                          >
                            {copy.removeMember}
                          </button>
                        )}
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
              {workspaceEditable ? (
                <button type="button" className={softPrimary} disabled={pending} onClick={() => void onSaveForum()}>
                  {copy.saveForum}
                </button>
              ) : null}

              {canAdd ? (
                <div className={`${softPanel} space-y-4 px-4 py-5`}>
                  <h3 className={`${blockTitle} text-white`}>{copy.addMemberTitle}</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className={fieldLabel} htmlFor="new-member-given">
                        {copy.givenName} ({dictionary.registration.fields.required})
                      </label>
                      <input
                        id="new-member-given"
                        className={softField}
                        required
                        autoComplete="given-name"
                        value={newMember.givenName}
                        onChange={(event) => setNewMember({ ...newMember, givenName: event.target.value })}
                      />
                    </div>
                    <div>
                      <label className={fieldLabel} htmlFor="new-member-family">
                        {copy.familyName} ({dictionary.registration.fields.required})
                      </label>
                      <input
                        id="new-member-family"
                        className={softField}
                        required
                        autoComplete="family-name"
                        value={newMember.familyName}
                        onChange={(event) => setNewMember({ ...newMember, familyName: event.target.value })}
                      />
                    </div>
                    <div>
                      <label className={fieldLabel} htmlFor="new-member-email">
                        {copy.memberEmail} ({dictionary.registration.fields.required})
                      </label>
                      <input
                        id="new-member-email"
                        type="email"
                        className={softField}
                        required
                        autoComplete="email"
                        value={newMember.email}
                        onChange={(event) => setNewMember({ ...newMember, email: event.target.value })}
                      />
                    </div>
                    <div>
                      <label className={fieldLabel} htmlFor="new-member-role">
                        {copy.memberRole}
                      </label>
                      <select
                        id="new-member-role"
                        className={softField}
                        value={newMember.role}
                        onChange={(event) =>
                          setNewMember({
                            ...newMember,
                            role: event.target.value === "deputy" ? "deputy" : "member",
                          })
                        }
                      >
                        <option value="member">{teamForm.roleMember}</option>
                        {!hasDeputy ? <option value="deputy">{teamForm.roleDeputy}</option> : null}
                      </select>
                    </div>
                  </div>
                  <button type="button" className={softPrimary} disabled={pending} onClick={() => void onAddMember()}>
                    {copy.addMember}
                  </button>
                </div>
              ) : null}
            </section>
          ) : null}

          {panel === "article" ? (
            <section className={`${shell} space-y-5 px-5 py-7 md:px-8`}>
              <div className={namePlate}>
                <h2 className="text-[1.35rem] font-semibold leading-tight md:text-[1.5rem]">{copy.articleTitle}</h2>
              </div>
              <p className={`${bodyText} text-white/90`}>{copy.articlePeriod}</p>
              <p className={`${supportText} text-[#B7CDFF]`}>
                {copy.articleStatus}: {articleLabel(copy, team.articleStatus)}
              </p>
              <div>
                <label className={fieldLabel} htmlFor="article-title">
                  {copy.articleName}
                </label>
                <input
                  id="article-title"
                  className={softField}
                  readOnly={!workspaceEditable}
                  disabled={!workspaceEditable}
                  value={team.articleTitle}
                  onChange={(event) => setTeam({ ...team, articleTitle: event.target.value })}
                />
              </div>
              <div>
                <label className={fieldLabel} htmlFor="article-summary">
                  {copy.articleSummary}
                </label>
                <textarea
                  id="article-summary"
                  className={`${softField} min-h-28`}
                  maxLength={ARTICLE_SUMMARY_MAX}
                  readOnly={!workspaceEditable}
                  disabled={!workspaceEditable}
                  value={team.articleSummary}
                  onChange={(event) => setTeam({ ...team, articleSummary: event.target.value })}
                />
                <p className={`mt-2 ${supportText}`}>
                  {copy.articleSummaryLimit} {team.articleSummary.length}/{ARTICLE_SUMMARY_MAX}
                </p>
              </div>
              <div>
                <label className={fieldLabel} htmlFor="article-url">
                  {copy.articleUrl}
                </label>
                <input
                  id="article-url"
                  type="url"
                  className={softField}
                  readOnly={!workspaceEditable}
                  disabled={!workspaceEditable}
                  value={team.articleUrl}
                  onChange={(event) => setTeam({ ...team, articleUrl: event.target.value })}
                />
              </div>
              {workspaceEditable ? (
                <button
                  type="button"
                  className={softPrimary}
                  disabled={pending || articleWindow() !== "open"}
                  onClick={() => void onSubmitArticle()}
                >
                  {team.articleStatus === "not_submitted" ? copy.articleSubmit : copy.articleReplace}
                </button>
              ) : null}
            </section>
          ) : null}

          <button type="button" className={softGhost} disabled={pending} onClick={() => void onSignOut()}>
            {copy.signOut}
          </button>
        </>
      )}

      <p>
        <a className={softGhost} href={localePath(locale, "equipes")}>
          {dictionary.nav.participatingTeams}
        </a>
      </p>
    </div>
  );
}

function roleLabel(teamForm: Dictionary["registration"]["teamForm"], role: MemberRole): string {
  if (role === "leader") {
    return teamForm.roleLeader;
  }

  if (role === "deputy") {
    return teamForm.roleDeputy;
  }

  return teamForm.roleMember;
}

function statusLabel(copy: Dictionary["workspace"], status: LeaderTeam["status"]): string {
  if (status === "suspended") {
    return copy.statusSuspended;
  }

  if (status === "rejected") {
    return copy.statusRejected;
  }

  return copy.statusSubmitted;
}

function articleLabel(copy: Dictionary["workspace"], status: ArticleStatus): string {
  if (status === "submitted") {
    return copy.articleSubmitted;
  }

  if (status === "verified") {
    return copy.articleVerified;
  }

  if (status === "correction_requested") {
    return copy.articleCorrection;
  }

  return copy.articleNotSubmitted;
}
