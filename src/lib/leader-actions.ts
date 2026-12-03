"use server";

import { revalidatePath } from "next/cache";
import type { LeaderTeam } from "@/lib/leader-types";
import {
  addLeaderMember,
  removeLeaderMember,
  renameLeaderTeam,
  saveLeaderForumProfiles,
  signOutLeader,
  submitLeaderArticle,
  verifyLeaderAccess,
  type LeaderAccessResult,
  type LeaderMemberDraft,
  type LeaderSaveResult,
  type LeaderVerifyResult,
} from "@/lib/leader-workspace";

export type { LeaderAccessResult, LeaderMemberDraft, LeaderSaveResult, LeaderTeam, LeaderVerifyResult };

export async function verifyLeaderAccessAction(code: string): Promise<LeaderVerifyResult> {
  return verifyLeaderAccess(code);
}

export async function signOutLeaderAction() {
  await signOutLeader();
}

export async function renameLeaderTeamAction(name: string): Promise<LeaderSaveResult> {
  const result = await renameLeaderTeam(name);
  if (result.status === "ok") {
    revalidatePublicTeams();
  }

  return result;
}

export async function addLeaderMemberAction(draft: LeaderMemberDraft): Promise<LeaderSaveResult> {
  const result = await addLeaderMember(draft);
  if (result.status === "ok") {
    revalidatePublicTeams();
  }

  return result;
}

export async function removeLeaderMemberAction(memberId: string): Promise<LeaderSaveResult> {
  const result = await removeLeaderMember(memberId);
  if (result.status === "ok") {
    revalidatePublicTeams();
  }

  return result;
}

export async function saveLeaderForumAction(
  members: readonly { memberId: string; forumUsername: string }[],
): Promise<LeaderSaveResult> {
  const result = await saveLeaderForumProfiles(members);
  if (result.status === "ok") {
    revalidatePublicTeams();
  }

  return result;
}

export async function submitLeaderArticleAction(
  title: string,
  summary: string,
  url: string,
): Promise<LeaderSaveResult> {
  const result = await submitLeaderArticle(title, summary, url);
  if (result.status === "ok") {
    revalidatePublicTeams();
  }

  return result;
}

function revalidatePublicTeams() {
  revalidatePath("/fr/equipes");
  revalidatePath("/en/equipes");
  revalidatePath("/fr/concours");
  revalidatePath("/en/concours");
  revalidatePath("/fr");
  revalidatePath("/en");
}
