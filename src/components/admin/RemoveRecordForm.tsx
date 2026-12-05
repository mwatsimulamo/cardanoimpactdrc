"use client";

import { useEffect, useActionState } from "react";
import { useRouter } from "next/navigation";
import { secondaryLink } from "@/components/classes";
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
  if (state === null) {
    return null;
  }

  if (state.status === "ok") {
    return (
      <div className="mt-3">
        <StatusMessage tone="success">{state.detail ?? "Retrait enregistré."}</StatusMessage>
      </div>
    );
  }

  return (
    <div className="mt-3">
      <StatusMessage tone="warning">{state.detail ?? "Le retrait n'a pas abouti."}</StatusMessage>
    </div>
  );
}
