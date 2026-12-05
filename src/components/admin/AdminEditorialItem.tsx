"use client";

import type { ReactNode } from "react";
import { OriginalImage } from "@/components/OriginalImage";
import { RemoveRecordForm } from "@/components/admin/RemoveRecordForm";
import { cardTitle, supportText } from "@/components/classes";

export function AdminEditorialItem({
  id,
  title,
  detail,
  imageSrc,
  kind,
  editor,
}: {
  id: string;
  title: string;
  detail: string;
  imageSrc: string | null;
  kind: "announcement" | "activity" | "gallery";
  editor?: ReactNode;
}) {
  return (
    <details className="group overflow-hidden rounded-xl border border-line bg-canvas open:col-span-full">
      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <div className="relative aspect-[16/10] overflow-hidden bg-surface">
          {imageSrc ? (
            <OriginalImage src={imageSrc} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-action/50" aria-hidden="true" />
          )}
        </div>
        <div className="px-4 py-4 md:px-5">
          <p className={`line-clamp-2 ${cardTitle}`}>{title}</p>
          <p className={`mt-1 ${supportText}`}>{detail}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="font-semibold text-ink group-open:hidden">Modifier</span>
            <span className="hidden font-semibold text-ink group-open:inline">Fermer</span>
            <span
              className="inline-flex"
              onClick={(event) => {
                // Empêche seulement l'ouverture/fermeture du <details>,
                // sans bloquer la soumission du formulaire « Retirer ».
                event.stopPropagation();
              }}
            >
              <RemoveRecordForm id={id} kind={kind} />
            </span>
          </div>
        </div>
      </summary>
      {editor ? <div className="border-t border-line px-4 py-5 md:px-6 md:py-6">{editor}</div> : null}
    </details>
  );
}
