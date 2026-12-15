"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink } from "@/components/ExternalLink";
import { fieldControl, fieldLabel, secondaryLink, supportText, textLink } from "@/components/classes";
import type { Dictionary } from "@/content/types";
import type { AdminTeamRecord } from "@/lib/published-records";

const teamStatusLabel: Record<string, string> = {
  submitted: "soumise",
  suspended: "suspendue",
  rejected: "rejetée",
};

export function AdminTeamsTable({
  teams,
  dictionary,
}: {
  teams: readonly AdminTeamRecord[];
  dictionary: Dictionary;
}) {
  const copy = dictionary.participatingTeams;
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible = useMemo(() => {
    if (needle.length === 0) {
      return teams;
    }
    return teams.filter((team) => {
      const haystack = [
        team.name,
        team.city,
        team.status,
        team.articleTitle,
        team.accessCode,
        ...team.members.map((member) => `${member.name} ${member.email} ${member.forumUsername}`),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [teams, needle]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <label className={`min-w-0 flex-1 ${fieldLabel}`}>
          {dictionary.adminUi.search}
          <input value={query} onChange={(event) => setQuery(event.target.value)} className={fieldControl} />
        </label>
        <div className="flex flex-wrap gap-2">
          <Link className={secondaryLink} href="/fr/admin/exports/membres">
            {dictionary.adminUi.exportMembers}
          </Link>
          <Link className={secondaryLink} href="/fr/admin/exports/equipes">
            {dictionary.adminUi.exportTeams}
          </Link>
          <Link className={secondaryLink} href="/fr/admin/exports/articles">
            {dictionary.adminUi.exportArticles}
          </Link>
        </div>
      </div>

      {visible.length === 0 ? (
        <p className={supportText}>Aucune équipe pour cette recherche.</p>
      ) : (
        <ul className="space-y-5">
          {visible.map((team) => (
            <li key={team.id} className="overflow-hidden rounded-2xl border border-line bg-canvas">
              <div className="flex flex-col gap-3 border-b border-line bg-surface/60 px-5 py-4 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <h3 className="text-[1.2rem] font-semibold leading-snug text-ink">{team.name}</h3>
                  <p className={`mt-1 ${supportText}`}>
                    {team.city} · {teamStatusLabel[team.status] ?? team.status} · {team.members.length} membre
                    {team.members.length > 1 ? "s" : ""}
                  </p>
                </div>
                <p className="shrink-0 font-mono text-[0.8125rem] text-ink">
                  Code : {team.accessCode || "—"}
                </p>
              </div>
              <div className="px-5 py-4">
                <ul className="divide-y divide-line/70">
                  {team.members.map((member) => (
                    <li key={`${team.id}-${member.email}`} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 md:flex-row md:items-baseline md:justify-between md:gap-6">
                      <p className="text-[0.9375rem] text-ink">
                        <span className="font-semibold">{member.name}</span>
                        <span className="text-muted">
                          {" "}
                          · {roleLabel(copy, member.role)}
                          {member.forumUsername ? ` · ${member.forumUsername}` : ""}
                        </span>
                      </p>
                      <a className={`${textLink} shrink-0 text-[0.9375rem]`} href={`mailto:${member.email}`}>
                        {member.email}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 border-t border-line pt-4">
                  {team.articleUrl ? (
                    <ExternalLink href={team.articleUrl} newTabLabel={dictionary.links.opensNewTab}>
                      Lire l&apos;article sur Cardano Forum
                    </ExternalLink>
                  ) : (
                    <p className={supportText}>Article non publié sur Cardano Forum.</p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className={supportText}>
        {dictionary.adminUi.exportHint} {visible.length} équipe(s) affichée(s).
      </p>
    </div>
  );
}

function roleLabel(copy: Dictionary["participatingTeams"], role: string): string {
  if (role === "leader") {
    return copy.roleLeader;
  }
  if (role === "deputy") {
    return copy.roleDeputy;
  }
  return copy.roleMember;
}
