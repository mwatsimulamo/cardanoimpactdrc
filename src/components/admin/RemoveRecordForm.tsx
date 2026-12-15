"use client";

import { useEffect, useActionState } from "react";
import { useRouter } from "next/navigation";
import { secondaryLink } from "@/components/classes";
import { showAdminToast } from "@/components/admin/AdminToast";
import { StatusMessage } from "@/components/StatusMessage";
import {
  removeActivityAction,
  removeAnnouncementAction,
  removeGalleryAction,
  type AdminActionState,
} from "@/lib/admin-record-actions";

const actions = {
  announcement: removeAnnouncementAction,
  activity: removeActivityAction,
  gallery: removeGalleryAction,
} as const;

export function RemoveRecordForm({
  id,
  kind,
}: {
  id: string;
  kind: keyof typeof actions;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(actions[kind], null);

  useEffect(() => {
    if (state?.status === "ok") {
      router.refresh();
    }
  }, [router, state]);

  return (
    <form action={action}>
      <input name="id" type="hidden" value={id} />
      <button type="submit" className={secondaryLink} disabled={pending}>
        {pending ? "Retrait…" : "Retirer"}
      </button>
      <RemoveNotice state={state} />
    </form>
  );
}

function RemoveNotice({ state }: { state: AdminActionState }) {
  const message =
    state === null
      ? null
      : state.status === "ok"
        ? (state.detail ?? "Retrait enregistré.")
        : (state.detail ?? "Le retrait n'a pas abouti.");

  useEffect(() => {
    if (message) {
      showAdminToast(message, state?.status === "ok" ? "success" : "warning");
    }
  }, [message, state?.status]);

  if (state === null || !message) {
    return null;
  }

  return (
    <div className="mt-3">
      <StatusMessage tone={state.status === "ok" ? "success" : "warning"}>{message}</StatusMessage>
    </div>
  );
}
