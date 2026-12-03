import Link from "next/link";
import { StatusMessage } from "@/components/StatusMessage";
import type { Dictionary } from "@/content/types";
import type { MemberRole, PublicTeam } from "@/lib/team-registration";

export type PublicTeamsStatus = "loading" | "error" | "ready";

export type PublicTeamRank = {
  teamId: string;
  place: number;
};

const BLUE = "#0033AD";
const YELLOW = "#F7D117";
const RED = "#CE1126";

export function placeAppearance(place: number | undefined) {
  if (place === 1 || place === 2 || place === 3) {
    return {
      shell: "border border-[#1f7a4d] bg-[#0f5c38] shadow-[0_12px_28px_rgb(15_92_56_/_22%)]",
      namePlate: "bg-[#e7f6ee] text-[#0f5c38]",
      body: "bg-white text-[#146c43]",
      quiet: "text-[#3d6b54]",
      line: "border-[#b7e0c8]",
      badge: "bg-[#1f7a4d] text-white",
      count: "bg-[#CE1126] text-white",
      roleLeader: "bg-[#1f7a4d] text-white",
      roleDeputy: "border border-[#1f7a4d] text-[#0f5c38]",
      roleMember: "bg-[#e7f6ee] text-[#146c43]",
      button: "bg-[#1f7a4d] hover:bg-[#0f5c38] focus-visible:outline-[#1f7a4d]",
    };
  }

  if (place === 4 || place === 5) {
    return {
      shell: "border border-[#e2c15a] bg-[#0033AD] shadow-[0_12px_28px_rgb(0_51_173_/_22%)]",
      namePlate: "bg-[#F7D117] text-[#0033AD]",
      body: "bg-white text-[#1b2430]",
      quiet: "text-[#5c6b82]",
      line: "border-[#ead78a]",
      badge: "bg-[#F7D117] text-[#1b2430]",
      count: "bg-[#CE1126] text-white",
      roleLeader: "bg-[#0033AD] text-white",
      roleDeputy: "border border-[#0033AD] text-[#0033AD]",
      roleMember: "bg-[#f4f7fb] text-[#3e4c63]",
      button: "bg-[#0033AD] hover:bg-[#002688] focus-visible:outline-[#0033AD]",
    };
  }

  return {
    shell: "border border-[#2454D6] bg-[#0033AD] shadow-[0_14px_32px_rgb(0_51_173_/_28%)]",
    namePlate: "bg-[#F7D117] text-[#0033AD]",
    body: "bg-white text-[#1b2430]",
    quiet: "text-[#5c6b82]",
    line: "border-[#d5dce6]",
    badge: "bg-[#0033AD] text-white",
    count: "bg-[#CE1126] text-white",
    roleLeader: "bg-[#0033AD] text-white",
    roleDeputy: "border border-[#0033AD] text-[#0033AD]",
    roleMember: "bg-[#f4f7fb] text-[#3e4c63]",
    button: "bg-[#0033AD] hover:bg-[#002688] focus-visible:outline-[#0033AD]",
  };
}

const articleButton =
  "inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#0033AD] px-4 text-center text-[0.9375rem] font-semibold text-white transition-colors duration-150 hover:bg-[#002688] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033AD]";

export function ForumArticleButton({
  href,
  label,
  newTabLabel,
}: {
  href: string;
  label: string;
  newTabLabel: string;
}) {
  return (
    <a className={articleButton} href={href} target="_blank" rel="noopener noreferrer">
      {label}
      <span className="sr-only"> ({newTabLabel})</span>
    </a>
  );
}

export function ResultsWorkbookButton({
  label,
  href,
  newTabLabel,
}: {
  label: string;
  href?: string | null;
  newTabLabel?: string;
}) {
  if (href) {
    return (
      <a className={articleButton} href={href} target="_blank" rel="noopener noreferrer">
        {label}
        {newTabLabel ? <span className="sr-only"> ({newTabLabel})</span> : null}
      </a>
    );
  }

  return (
    <Link className={articleButton} href="/media/results/workbook">
      {label}
    </Link>
  );
}

export function PublicTeamsBoard({
  teams,
  copy,
  newTabLabel,
  ranks = [],
  status = "ready",
}: {
  teams: readonly PublicTeam[];
  copy: Dictionary["participatingTeams"];
  newTabLabel: string;
  ranks?: readonly PublicTeamRank[];
  status?: PublicTeamsStatus;
}) {
  if (status === "loading") {
    return (
      <div className="mt-10">
        <StatusMessage>{copy.loading}</StatusMessage>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mt-10">
        <StatusMessage tone="danger">{copy.error}</StatusMessage>
      </div>
    );
  }

  if (teams.length === 0) {
    return (
      <p className="mt-10 text-base leading-[1.7] text-[#1b2430] hyphens-auto text-pretty md:text-justify">
        {copy.empty}
      </p>
    );
  }

  const rankByTeam = new Map(ranks.map((rank) => [rank.teamId, rank.place]));
  const ordered = [...teams].sort((left, right) => comparePlaces(rankByTeam.get(left.id), rankByTeam.get(right.id)));

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 rounded-full bg-[#0033AD] px-3.5 py-1.5 text-[0.875rem] font-semibold text-white">
          <span className="tabular-nums">{teams.length}</span>
          <span>{copy.rosterCount}</span>
        </p>
        <span
          aria-hidden="true"
          className="hidden h-2 w-16 rounded-full sm:block"
          style={{
            background: `linear-gradient(90deg, ${BLUE} 0 55%, ${YELLOW} 55% 82%, ${RED} 82% 100%)`,
          }}
        />
      </div>

      <ul className="mt-5 grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {ordered.map((team) => {
          const place = rankByTeam.get(team.id);
          const tone = placeAppearance(place);
          return (
            <li key={team.id} className={`relative flex h-full flex-col overflow-hidden rounded-2xl ${tone.shell}`}>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full opacity-30"
                style={{ background: YELLOW }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -left-6 size-28 rounded-full opacity-25"
                style={{ background: RED }}
              />

              <div className={`relative z-[1] px-4 pb-3 pt-4 ${tone.namePlate}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    {place ? <RankMark place={place} label={placeLabel(copy, place)} badge={tone.badge} /> : null}
                    <h3
                      className="min-w-0 truncate text-[1.2rem] font-bold leading-[1.25] tracking-[-0.01em] md:text-[1.3rem]"
                      title={team.name}
                    >
                      {team.name}
                    </h3>
                  </div>
                  <p
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[0.75rem] font-bold uppercase tracking-[0.04em] ${tone.count}`}
                  >
                    <span className="tabular-nums">{shownCount(team)}</span> {copy.memberCount}
                  </p>
                </div>
              </div>

              <div className={`relative z-[1] flex flex-1 flex-col px-4 py-4 ${tone.body}`}>
                {team.members.length > 0 ? (
                  <ul className="space-y-2.5">
                    {team.members.map((member, memberIndex) => (
                      <li
                        key={`${team.id}-${memberIndex}-${member.role}-${member.givenName}-${member.familyName}`}
                        className="flex items-center justify-between gap-3"
                      >
                        <p
                          className="min-w-0 truncate font-semibold leading-snug"
                          title={`${member.givenName} ${member.familyName}`}
                        >
                          {member.givenName} {member.familyName}
                        </p>
                        <RoleBadge
                          role={member.role}
                          label={roleLabel(copy, member.role)}
                          leader={tone.roleLeader}
                          deputy={tone.roleDeputy}
                          member={tone.roleMember}
                        />
                      </li>
                    ))}
                  </ul>
                ) : null}
                <Subject
                  team={team}
                  copy={copy}
                  newTabLabel={newTabLabel}
                  quiet={tone.quiet}
                  line={tone.line}
                  button={tone.button}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Subject({
  team,
  copy,
  newTabLabel,
  quiet,
  line,
  button,
}: {
  team: PublicTeam;
  copy: Dictionary["participatingTeams"];
  newTabLabel: string;
  quiet: string;
  line: string;
  button: string;
}) {
  const hasSubject = Boolean(team.articleTitle || team.articleSummary);

  return (
    <div className={`mt-auto space-y-3 border-t pt-4 ${line}`}>
      {team.articleTitle ? (
        <p className="text-base font-semibold leading-[1.45] hyphens-auto text-pretty md:text-justify">
          {team.articleTitle}
        </p>
      ) : null}
      {team.articleSummary ? (
        <p className={`text-[0.9375rem] leading-[1.6] hyphens-auto text-pretty md:text-justify ${quiet}`}>
          {team.articleSummary}
        </p>
      ) : null}
      {!hasSubject && !team.articleUrl ? (
        <p className={`text-[0.9375rem] leading-[1.5] ${quiet}`}>{copy.topicMissing}</p>
      ) : null}
      {team.articleUrl ? (
        <a
          className={`inline-flex min-h-12 w-full items-center justify-center rounded-xl px-4 text-center text-[0.9375rem] font-semibold text-white transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${button}`}
          href={team.articleUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {copy.readArticle}
          <span className="sr-only"> ({newTabLabel})</span>
        </a>
      ) : hasSubject ? (
        <p className={`text-[0.9375rem] leading-[1.5] ${quiet}`}>{copy.articleMissing}</p>
      ) : null}
    </div>
  );
}

function RankMark({ place, label, badge }: { place: number; label: string; badge: string }) {
  return (
    <p
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[1.05rem] font-bold tabular-nums ${badge}`}
    >
      <span className="sr-only">{label} </span>
      {place}
    </p>
  );
}

function placeLabel(copy: Dictionary["participatingTeams"], place: number): string {
  if (place === 1 || place === 2 || place === 3) {
    return copy.places[place - 1] ?? `${copy.placeLabel} ${place}`;
  }

  return `${copy.placeLabel} ${place}`;
}

function comparePlaces(left: number | undefined, right: number | undefined): number {
  if (left && right) {
    return left - right;
  }

  if (left) {
    return -1;
  }

  if (right) {
    return 1;
  }

  return 0;
}

function RoleBadge({
  role,
  label,
  leader,
  deputy,
  member,
}: {
  role: MemberRole;
  label: string;
  leader: string;
  deputy: string;
  member: string;
}) {
  const tone = role === "leader" ? leader : role === "deputy" ? deputy : member;

  return (
    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.72rem] font-semibold uppercase tracking-[0.03em] ${tone}`}>
      {label}
    </span>
  );
}

function shownCount(team: PublicTeam): number {
  return team.members.length > 0 ? team.members.length : team.memberCount;
}

function roleLabel(copy: Dictionary["participatingTeams"], role: MemberRole): string {
  if (role === "leader") {
    return copy.roleLeader;
  }

  if (role === "deputy") {
    return copy.roleDeputy;
  }

  return copy.roleMember;
}
