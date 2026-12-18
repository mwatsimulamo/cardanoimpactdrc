"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ArticleBody } from "@/components/ArticleBody";
import { bodyText, fieldControl, fieldLabel, primaryLink, secondaryLink, supportText } from "@/components/classes";
import { showAdminToast } from "@/components/admin/AdminToast";
import { RichTextField } from "@/components/admin/RichTextField";
import { StatusMessage } from "@/components/StatusMessage";
import type { Dictionary } from "@/content/types";
import {
  saveActivityAction,
  saveAnnouncementAction,
  saveGalleryAction,
  savePhaseAction,
  saveResultAction,
  saveWorkshopCardImageAction,
  type AdminActionState,
} from "@/lib/admin-record-actions";
import type { ActivityCategory } from "@/lib/documented-activities";
import {
  adminPhaseStatusValue,
  isRegistrationOpen,
  isRegistrationPhase,
  phaseKeys,
  statusTone,
  statusesForPhase,
  type PhaseKey,
  type RoadmapStatus,
} from "@/lib/program-roadmap";
import type { AdminTeamOption } from "@/lib/published-records";
import { IMAGE_MAX_BYTES, IMAGE_MAX_MB } from "@/lib/upload-limits";

export type ResultParticipantTeam = {
  teamName: string;
  members: readonly { name: string; email: string; role: string }[];
};

export function PhaseStatusForm({
  phaseKey,
  title,
  when,
  status,
  dictionary,
}: {
  phaseKey: string;
  title: string;
  when: string;
  status: RoadmapStatus;
  dictionary: Dictionary;
}) {
  const [state, action, pending] = useActionState(savePhaseAction, null);
  const key = phaseKeys.includes(phaseKey as PhaseKey) ? (phaseKey as PhaseKey) : null;
  const options = key ? statusesForPhase(key) : (["upcoming", "current", "done", "postponed"] as const);
  const registration = key ? isRegistrationPhase(key) : false;
  const formOpen = isRegistrationOpen(status);
  const selectValue = key ? adminPhaseStatusValue(key, status) : status;

  return (
    <form action={action} className="border border-line bg-canvas px-5 py-5 transition-colors duration-150 hover:bg-surface/40">
      <h2 className="text-[1.25rem] font-semibold text-ink">{title}</h2>
      <p className={`mt-1 ${supportText}`}>{when}</p>
      <input name="phase" type="hidden" value={phaseKey} />
      <label className={`mt-4 ${fieldLabel}`} htmlFor={`phase-${phaseKey}`}>
        {dictionary.adminUi.phaseStatus}
      </label>
      <div className="mt-2 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="size-3 shrink-0 rounded-sm"
          style={{ backgroundColor: statusTone[selectValue].mark }}
        />
        <select id={`phase-${phaseKey}`} name="status" defaultValue={selectValue} className={fieldControl}>
          {options.map((item) => (
            <option key={item} value={item}>
              {dictionary.timeline[item]}
            </option>
          ))}
        </select>
      </div>
      {registration ? (
        <p className={`mt-3 ${supportText}`}>
          {dictionary.adminUi.phaseRegistration} :{" "}
          <span className="font-semibold text-ink">
            {formOpen ? dictionary.adminUi.phaseFormOpen : dictionary.adminUi.phaseFormClosed}
          </span>
          . En cours = formulaire accessible. Terminé = formulaire indisponible. Les enregistrements déjà reçus restent.
        </p>
      ) : (
        <p className={`mt-3 ${supportText}`}>
          Étape de programme sans formulaire d&apos;inscription lié. « En cours » et « Terminé » décrivent l&apos;avancement, pas une ouverture de formulaire.
        </p>
      )}
      <div className="mt-4">
        <button type="submit" className={primaryLink} disabled={pending}>
          {dictionary.adminUi.save}
        </button>
      </div>
      <ActionNotice state={state} dictionary={dictionary} />
    </form>
  );
}

export function WorkshopCardImageForm({
  dictionary,
  hasImage,
  previewSrc,
}: {
  dictionary: Dictionary;
  hasImage: boolean;
  previewSrc: string | null;
}) {
  const [state, action, pending] = useActionState(saveWorkshopCardImageAction, null);
  const copy = dictionary.adminUi;

  return (
    <form action={action} className="border border-line bg-canvas px-5 py-5">
      <input type="hidden" name="slot" value="workshop" />
      <h2 className="text-[1.25rem] font-semibold text-ink">Image — session en présentiel</h2>
      <p className={`mt-2 ${bodyText}`}>
        Cette photographie apparaît sur la carte « Session en présentiel » de la page Inscription. L&apos;original est
        conservé. Sans dépôt, une image du dépôt public reste affichée.
      </p>
      {previewSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={previewSrc} alt="" className="mt-4 aspect-[16/10] w-full max-w-md rounded-xl object-cover" />
      ) : null}
      <div className="mt-4">
        <ImageField hint={hasImage ? "Choisir une nouvelle image remplace l'actuelle." : undefined} />
      </div>
      <div className="mt-4">
        <button type="submit" className={primaryLink} disabled={pending}>
          {copy.save}
        </button>
      </div>
      <ActionNotice state={state} dictionary={dictionary} />
    </form>
  );
}

export function AnnouncementForm({
  dictionary,
  record,
}: {
  dictionary: Dictionary;
  record?: { id: string; title: string; body: string };
}) {
  const [state, action, pending] = useActionState(saveAnnouncementAction, null);
  const [preview, setPreview] = useState("");
  const copy = dictionary.adminUi;
  const formRef = useResetOnSuccess(state, !record);

  return (
    <form ref={formRef} action={action} className="w-full max-w-5xl space-y-4">
      {record ? <input type="hidden" name="id" value={record.id} /> : null}
      <h2 className="text-[1.25rem] font-semibold text-ink">{record ? "Modifier l'annonce" : copy.create}</h2>
      <p className={bodyText}>
        {record
          ? "Le brouillon retire l'annonce du site. Publier la remet en ligne, à la même adresse."
          : "Le texte est publié tel que vous l'écrivez, sur les pages française et anglaise. Titres, liens et images dans le corps sont conservés."}
      </p>
      <TextField name="title" label="Titre" defaultValue={record?.title ?? ""} required />
      <RichTextField key={record?.id ?? "new-announcement"} name="body" label="Texte" defaultValue={record?.body ?? ""} />
      <button
        type="button"
        className={secondaryLink}
        onClick={() => {
          if (!formRef.current) {
            return;
          }
          setPreview(String(new FormData(formRef.current).get("body") ?? ""));
        }}
      >
        Aperçu
      </button>
      {preview ? (
        <div className="border border-line bg-canvas px-5 py-5">
          <p className={supportText}>Aperçu du texte, avant publication.</p>
          <div className="mt-4">
            <ArticleBody text={preview} />
          </div>
        </div>
      ) : null}
      <NotifyFields />
      <PublishButtons pending={pending} draft={copy.draft} publish={copy.publish} />
      <ActionNotice state={state} dictionary={dictionary} />
    </form>
  );
}

export function ResultForm({
  dictionary,
  teams,
  statement,
  place1,
  place2,
  place3,
  workbookUrl = "",
  teamPlaces = [],
  participants = [],
}: {
  dictionary: Dictionary;
  teams: readonly AdminTeamOption[];
  statement: string;
  place1: string;
  place2: string;
  place3: string;
  workbookUrl?: string;
  teamPlaces?: readonly { teamId: string; place: number }[];
  participants?: readonly ResultParticipantTeam[];
}) {
  const [state, action, pending] = useActionState(saveResultAction, null);
  const copy = dictionary.adminUi;
  const places = [
    ["place1", "1", place1],
    ["place2", "2", place2],
    ["place3", "3", place3],
  ] as const;

  return (
    <form action={action} className="max-w-2xl space-y-4 border border-line bg-canvas px-5 py-6 md:px-8">
      <h2 className="text-[1.25rem] font-semibold text-ink">Saisie du résultat</h2>
      <p className={bodyText}>{copy.resultsPublish}</p>
      {places.map(([name, label, value]) => (
        <label key={name} className={fieldLabel}>
          {copy.resultsPlace} {label}
          <select name={name} defaultValue={value} className={`mt-2 ${fieldControl}`}>
            <option value="">—</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </label>
      ))}
      <div className="space-y-3 border border-line bg-surface px-4 py-4">
        <p className={fieldLabel}>Places suivantes</p>
        <p className={supportText}>
          Indiquez 4, 5, puis les places suivantes. 4 et 5 s&apos;affichent en jaune. Les autres gardent la fiche habituelle. Une case vide n&apos;affiche pas de rang.
        </p>
        <ul className="space-y-3">
          {teams.map((team) => (
            <li key={team.id}>
              <label className={fieldLabel}>
                {team.name}
                <input
                  name={`extraPlace-${team.id}`}
                  type="number"
                  min={4}
                  max={99}
                  inputMode="numeric"
                  defaultValue={teamPlaces.find((item) => item.teamId === team.id)?.place ?? ""}
                  className={`mt-2 ${fieldControl}`}
                />
              </label>
            </li>
          ))}
        </ul>
      </div>
      <RichTextField name="statement" label="Texte du résultat" defaultValue={statement} allowImages={false} />
      <div className="space-y-3 border border-line bg-surface px-4 py-4">
        <p className={fieldLabel}>Résultats complets : lien Google Sheet</p>
        <p className={supportText}>
          Les résultats se partagent uniquement par un lien Google Sheet : aucun fichier .xls / .xlsx, aucune image. Dans
          Google Sheets, choisissez Partager → « Tous les utilisateurs disposant du lien » → Lecteur, puis collez le lien ici.
          Il est obligatoire pour publier.
        </p>
        <label className={fieldLabel}>
          Lien Google Sheet
          <input
            name="workbookUrl"
            type="url"
            inputMode="url"
            defaultValue={workbookUrl}
            placeholder="https://docs.google.com/spreadsheets/d/…"
            className={`mt-2 ${fieldControl}`}
          />
        </label>
      </div>
      <ResultMailFields participants={participants} />
      <PublishButtons pending={pending} draft={copy.draft} publish={copy.publish} />
      <ActionNotice state={state} dictionary={dictionary} />
    </form>
  );
}

export function ActivityForm({
  dictionary,
  categories,
  record,
}: {
  dictionary: Dictionary;
  categories: readonly { id: ActivityCategory; label: string }[];
  record?: { id: string; category: ActivityCategory; title: string; description: string; occurredOn: string };
}) {
  const [state, action, pending] = useActionState(saveActivityAction, null);
  const [preview, setPreview] = useState("");
  const copy = dictionary.adminUi;
  const formRef = useResetOnSuccess(state, !record);

  return (
    <form ref={formRef} action={action} className="w-full max-w-5xl space-y-4">
      {record ? <input type="hidden" name="id" value={record.id} /> : null}
      <h2 className="text-[1.25rem] font-semibold text-ink">{record ? "Modifier l'activité" : copy.create}</h2>
      <p className={bodyText}>
        Date déjà passée, description et photographie de couverture. Vous pouvez aussi placer des images dans le texte. L&apos;original est conservé. Une activité à venir ne peut pas être publiée comme tenue.
        {record ? " Le brouillon retire la fiche du site. Sans nouvelle photographie, l'originale est conservée." : ""}
      </p>
      <label className={fieldLabel}>
        Catégorie
        <select name="category" className={`mt-2 ${fieldControl}`} defaultValue={record?.category ?? categories[0]?.id}>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <TextField name="title" label="Titre (ex. Première session)" defaultValue={record?.title ?? ""} required />
      <RichTextField key={record?.id ?? "new-activity"} name="description" label="Description" defaultValue={record?.description ?? ""} />
      <label className={fieldLabel}>
        Date réelle
        <input name="occurredOn" type="date" defaultValue={record?.occurredOn ?? ""} className={`mt-2 ${fieldControl}`} />
      </label>
      <ImageField hint={record ? "Laisser vide pour conserver la photographie actuelle." : undefined} />
      <button
        type="button"
        className={secondaryLink}
        onClick={() => {
          if (!formRef.current) {
            return;
          }
          setPreview(String(new FormData(formRef.current).get("description") ?? ""));
        }}
      >
        Aperçu
      </button>
      {preview ? (
        <div className="border border-line bg-canvas px-5 py-5">
          <p className={supportText}>Aperçu de la description, avant publication.</p>
          <div className="mt-4">
            <ArticleBody text={preview} />
          </div>
        </div>
      ) : null}
      <NotifyFields />
      <PublishButtons pending={pending} draft={copy.draft} publish={copy.publish} />
      <ActionNotice state={state} dictionary={dictionary} />
    </form>
  );
}

export function GalleryForm({ dictionary }: { dictionary: Dictionary }) {
  const [state, action, pending] = useActionState(saveGalleryAction, null);
  const formRef = useResetOnSuccess(state);

  return (
    <form ref={formRef} action={action} className="max-w-2xl space-y-4 border border-line bg-canvas px-5 py-5">
      <h2 className="text-[1.25rem] font-semibold text-ink">{dictionary.adminUi.create}</h2>
      <ImageField />
      <TextArea name="description" label="Description" />
      <PublishButtons pending={pending} draft={dictionary.adminUi.draft} publish={dictionary.adminUi.publish} />
      <ActionNotice state={state} dictionary={dictionary} />
    </form>
  );
}

function NotifyFields() {
  return (
    <fieldset className="space-y-2 border border-line px-4 py-4">
      <legend className={fieldLabel}>Courriel après publication</legend>
      <p className={supportText}>
        Pour prévenir quelqu&apos;un, cochez au moins un groupe puis publiez. Sans case cochée, la page est publiée mais aucun courriel ne part. Le sujet indique la catégorie et le titre. Le bouton du message ouvre la page publiée. La publication reste enregistrée même si l&apos;envoi échoue.
      </p>
      <label className="flex min-h-11 items-center gap-3 text-base text-ink">
        <input name="audience" type="checkbox" value="teams" />
        Toutes les équipes
      </label>
      <label className="flex min-h-11 items-center gap-3 text-base text-ink">
        <input name="audience" type="checkbox" value="leaders" />
        Responsables d&apos;équipe
      </label>
      <label className="flex min-h-11 items-center gap-3 text-base text-ink">
        <input name="audience" type="checkbox" value="members" />
        Membres, hors responsables
      </label>
      <label className="flex min-h-11 items-center gap-3 text-base text-ink">
        <input name="audience" type="checkbox" value="subscribers" defaultChecked />
        Abonnés à la lettre
      </label>
      <label className={fieldLabel}>
        Message du courriel
        <textarea name="mailNote" rows={4} className={fieldControl} />
      </label>
    </fieldset>
  );
}

function ResultMailFields({ participants }: { participants: readonly ResultParticipantTeam[] }) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());
  const allEmails = participants.flatMap((team) => team.members.map((member) => member.email));
  const allChecked = allEmails.length > 0 && allEmails.every((email) => selected.has(email));

  function toggle(emails: readonly string[], checked: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      for (const email of emails) {
        if (checked) {
          next.add(email);
        } else {
          next.delete(email);
        }
      }
      return next;
    });
  }

  return (
    <fieldset className="space-y-3 border border-line px-4 py-4">
      <legend className={fieldLabel}>Courriel aux participants après publication</legend>
      <p className={supportText}>
        Cochez les participants qui recevront le courriel, puis publiez. Le message contient un bouton « Voir les
        résultats » qui ouvre le Google Sheet. Sans case cochée, le résultat est publié mais aucun courriel ne part. La
        publication reste enregistrée même si l&apos;envoi échoue.
      </p>
      {participants.length === 0 ? (
        <p className={supportText}>Aucun participant : aucune équipe soumise, ou la liste n&apos;a pas pu être lue.</p>
      ) : (
        <>
          <label className="flex min-h-11 items-center gap-3 text-base font-semibold text-ink">
            <input type="checkbox" checked={allChecked} onChange={(event) => toggle(allEmails, event.target.checked)} />
            Tous les participants ({allEmails.length}) — {selected.size} coché(s)
          </label>
          <ul className="space-y-3">
            {participants.map((team) => {
              const emails = team.members.map((member) => member.email);
              const teamChecked = emails.length > 0 && emails.every((email) => selected.has(email));
              return (
                <li key={team.teamName} className="border border-line bg-surface px-3 py-3">
                  <label className="flex min-h-11 items-center gap-3 text-base font-semibold text-ink">
                    <input type="checkbox" checked={teamChecked} onChange={(event) => toggle(emails, event.target.checked)} />
                    {team.teamName}
                  </label>
                  <ul className="mt-1 space-y-1 pl-7">
                    {team.members.map((member) => (
                      <li key={member.email}>
                        <label className="flex min-h-11 items-center gap-3 text-base text-ink">
                          <input
                            name="participant"
                            type="checkbox"
                            value={member.email}
                            checked={selected.has(member.email)}
                            onChange={(event) => toggle([member.email], event.target.checked)}
                          />
                          <span>
                            {member.name || member.email}
                            {member.role === "leader" ? " (responsable)" : ""}
                            <span className={`block ${supportText}`}>{member.email}</span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <label className={fieldLabel}>
        Message du courriel
        <textarea name="mailNote" rows={4} className={fieldControl} />
      </label>
    </fieldset>
  );
}

function PublishButtons({ pending, draft, publish }: { pending: boolean; draft: string; publish: string }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <button type="submit" name="intent" value="draft" className={secondaryLink} disabled={pending}>
        {draft}
      </button>
      <button type="submit" name="intent" value="publish" className={primaryLink} disabled={pending}>
        {publish}
      </button>
    </div>
  );
}

function TextField({
  name,
  label,
  defaultValue = "",
  required = false,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <label className={fieldLabel}>
      {label}
      <input name={name} defaultValue={defaultValue} required={required} maxLength={180} className={`mt-2 ${fieldControl}`} />
    </label>
  );
}

function TextArea({ name, label, defaultValue = "" }: { name: string; label: string; defaultValue?: string }) {
  return (
    <label className={fieldLabel}>
      {label}
      <textarea name={name} defaultValue={defaultValue} rows={5} className={`mt-2 ${fieldControl}`} />
    </label>
  );
}

function ImageField({ hint }: { hint?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) {
      return;
    }

    const onReset = () => {
      setPreview((current) => {
        if (current) {
          URL.revokeObjectURL(current);
        }
        return null;
      });
      setMessage("");
    };
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, []);

  return (
    <div>
      <label className={fieldLabel}>
        Image
        <input
          ref={inputRef}
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={`mt-2 ${fieldControl}`}
          onChange={(event) => {
            const file = event.target.files?.[0];
            setPreview((current) => {
              if (current) {
                URL.revokeObjectURL(current);
              }
              return file ? URL.createObjectURL(file) : null;
            });
            setMessage(file && file.size > IMAGE_MAX_BYTES ? `Cette image dépasse ${IMAGE_MAX_MB} Mo.` : "");
          }}
        />
      </label>
      {hint ? <p className={`mt-2 ${supportText}`}>{hint}</p> : null}
      {message ? <p className={`mt-2 ${supportText}`}>{message}</p> : null}
      {preview ? (
        // Aperçu local de l'original choisi. Le fichier déposé n'est pas recompressé.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="mt-3 aspect-[4/3] w-full max-w-sm border border-line object-contain" />
      ) : null}
    </div>
  );
}

function useResetOnSuccess(state: AdminActionState, enabled = true) {
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    // Uniquement après un enregistrement réussi. En cas d'erreur ou de limite
    // dépassée, le formulaire (texte riche compris) n'est pas effacé.
    if (enabled && state?.status === "ok") {
      formRef.current?.reset();
    }
  }, [enabled, state]);

  return formRef;
}

function ActionNotice({ state, dictionary }: { state: AdminActionState; dictionary: Dictionary }) {
  const copy = dictionary.adminUi;
  const message =
    state === null
      ? null
      : (state.detail ??
        (state.status === "ok"
          ? copy.saved
          : state.status === "missing"
            ? copy.tableMissing
            : state.status === "forbidden"
              ? copy.unauthorized
              : copy.actionFailed));

  useEffect(() => {
    if (message) {
      showAdminToast(message, state?.status === "ok" ? "success" : "warning");
    }
  }, [message, state?.status]);

  if (state === null || !message) {
    return null;
  }

  return (
    <div className="mt-4">
      <StatusMessage tone={state.status === "ok" ? "success" : "warning"}>{message}</StatusMessage>
    </div>
  );
}
