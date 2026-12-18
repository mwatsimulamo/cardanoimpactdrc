"use client";

import { useRouter } from "next/navigation";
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
import { prepareImage } from "@/lib/prepare-image";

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

type GalleryDraft = {
  key: string;
  file: File;
  preview: string;
  note: string;
  description: string;
  state: "ready" | "sending" | "error";
  error: string;
};

const GALLERY_DESCRIPTION_MAX = 500;

/**
 * Ajout groupé : on choisit plusieurs photos, chacune reçoit sa description
 * (ou la description commune), puis elles partent une par une. Chaque envoi
 * reste sous la limite de Vercel ; une photo refusée n'empêche pas les autres.
 */
export function GalleryForm({ dictionary }: { dictionary: Dictionary }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [drafts, setDrafts] = useState<GalleryDraft[]>([]);
  const [shared, setShared] = useState("");
  const [preparing, setPreparing] = useState(false);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState("");
  const [rejected, setRejected] = useState<string[]>([]);

  useEffect(
    () => () => {
      drafts.forEach((draft) => URL.revokeObjectURL(draft.preview));
    },
    // Nettoyage au démontage uniquement.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  async function addFiles(files: FileList | null) {
    if (!files || files.length === 0) {
      return;
    }

    setPreparing(true);
    const added: GalleryDraft[] = [];
    const refused: string[] = [];
    for (const file of Array.from(files)) {
      const prepared = await prepareImage(file);
      if (prepared.status === "error") {
        refused.push(prepared.message);
        continue;
      }
      added.push({
        key: crypto.randomUUID(),
        file: prepared.file,
        preview: URL.createObjectURL(prepared.file),
        note: prepared.note,
        description: "",
        state: "ready",
        error: "",
      });
    }
    setDrafts((current) => [...current, ...added]);
    setRejected(refused);
    setPreparing(false);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function update(key: string, patch: Partial<GalleryDraft>) {
    setDrafts((current) => current.map((draft) => (draft.key === key ? { ...draft, ...patch } : draft)));
  }

  function remove(key: string) {
    setDrafts((current) => {
      const target = current.find((draft) => draft.key === key);
      if (target) {
        URL.revokeObjectURL(target.preview);
      }
      return current.filter((draft) => draft.key !== key);
    });
  }

  async function send(intent: "draft" | "publish") {
    const sharedText = shared.trim();
    const missing = drafts.filter((draft) => !draft.description.trim() && !sharedText);
    if (missing.length > 0) {
      missing.forEach((draft) => update(draft.key, { state: "error", error: "Ajoutez une description (ou une description commune)." }));
      showAdminToast("Chaque photo a besoin d'une description.", "warning");
      return;
    }

    setSending(true);
    let saved = 0;
    const queue = [...drafts];
    for (const [index, draft] of queue.entries()) {
      setProgress(`Envoi ${index + 1} / ${queue.length}…`);
      update(draft.key, { state: "sending", error: "" });
      const formData = new FormData();
      formData.set("image", draft.file);
      formData.set("description", (draft.description.trim() || sharedText).slice(0, GALLERY_DESCRIPTION_MAX));
      formData.set("intent", intent);
      let result: AdminActionState = null;
      try {
        result = await saveGalleryAction(null, formData);
      } catch {
        result = { status: "error", detail: "Envoi interrompu. Vérifiez la connexion puis réessayez." };
      }
      if (result?.status === "ok") {
        saved += 1;
        remove(draft.key);
      } else {
        update(draft.key, {
          state: "error",
          error: result?.detail ?? (result?.status === "forbidden" ? dictionary.adminUi.unauthorized : dictionary.adminUi.actionFailed),
        });
      }
    }
    setSending(false);
    setProgress("");
    const failed = queue.length - saved;
    showAdminToast(
      failed === 0
        ? `${saved} photo${saved > 1 ? "s" : ""} ${intent === "publish" ? "publiée" : "enregistrée"}${saved > 1 ? "s" : ""}.`
        : `${saved} envoyée${saved > 1 ? "s" : ""}, ${failed} à reprendre (voir le message sous la photo).`,
      failed === 0 ? "success" : "warning",
    );
    if (failed === 0) {
      setShared("");
    }
    router.refresh();
  }

  const busy = preparing || sending;

  return (
    <section className="max-w-4xl space-y-5 border border-line bg-canvas px-5 py-5">
      <div>
        <h2 className="text-[1.25rem] font-semibold text-ink">{dictionary.adminUi.create}</h2>
        <p className={`mt-2 ${supportText}`}>
          Choisissez une ou plusieurs photos (JPEG, PNG, WebP, HEIC d&apos;iPhone…). Une photo de plus de 4 Mo, ou dans
          un autre format, est allégée automatiquement en JPEG de haute qualité avant l&apos;envoi.
        </p>
      </div>

      <label className={fieldLabel}>
        Photos
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          disabled={busy}
          className={`mt-2 ${fieldControl}`}
          onChange={(event) => void addFiles(event.currentTarget.files)}
        />
      </label>
      {preparing ? <p className={supportText}>Préparation des photos…</p> : null}
      {rejected.length > 0 ? (
        <StatusMessage tone="warning">
          {rejected.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </StatusMessage>
      ) : null}

      {drafts.length > 0 ? (
        <>
          <label className={fieldLabel}>
            Description commune (facultative)
            <textarea
              value={shared}
              maxLength={GALLERY_DESCRIPTION_MAX}
              onChange={(event) => setShared(event.target.value)}
              rows={2}
              placeholder="Utilisée pour les photos sans description propre, ex. « Atelier en présentiel, Goma, 18 décembre 2026 »"
              className={`mt-2 ${fieldControl}`}
            />
          </label>

          <ul className="grid gap-4 sm:grid-cols-2">
            {drafts.map((draft, index) => (
              <li key={draft.key} className="flex flex-col gap-3 rounded-xl border border-line bg-surface/50 p-3">
                <div className="relative">
                  {/* Aperçu local du fichier qui sera envoyé. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={draft.preview} alt="" className="aspect-[4/3] w-full rounded-lg object-cover" />
                  <span className="absolute left-2 top-2 rounded-[2px] bg-[#0b1736]/85 px-2 py-0.5 text-[0.8125rem] font-semibold text-white">
                    {index + 1}
                  </span>
                </div>
                <p className={supportText}>{draft.note}</p>
                <label className={fieldLabel}>
                  Description
                  <textarea
                    value={draft.description}
                    maxLength={GALLERY_DESCRIPTION_MAX}
                    onChange={(event) => update(draft.key, { description: event.target.value, state: "ready", error: "" })}
                    rows={2}
                    placeholder={shared.trim() ? "Vide : la description commune sera utilisée" : "Ce que montre la photo"}
                    className={`mt-2 ${fieldControl}`}
                    disabled={sending}
                  />
                </label>
                {draft.state === "sending" ? <p className={supportText}>Envoi en cours…</p> : null}
                {draft.error ? <StatusMessage tone="warning">{draft.error}</StatusMessage> : null}
                <button
                  type="button"
                  className={`${secondaryLink} self-start`}
                  onClick={() => remove(draft.key)}
                  disabled={sending}
                >
                  Retirer
                </button>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button type="button" className={secondaryLink} disabled={busy} onClick={() => void send("draft")}>
              {dictionary.adminUi.draft}
            </button>
            <button type="button" className={primaryLink} disabled={busy} onClick={() => void send("publish")}>
              {dictionary.adminUi.publish} ({drafts.length})
            </button>
            {progress ? <p className={supportText} aria-live="polite">{progress}</p> : null}
          </div>
        </>
      ) : null}
    </section>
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
          accept="image/*"
          className={`mt-2 ${fieldControl}`}
          onChange={async (event) => {
            const input = event.currentTarget;
            const chosen = input.files?.[0];
            setPreview((current) => {
              if (current) {
                URL.revokeObjectURL(current);
              }
              return null;
            });
            if (!chosen) {
              setMessage("");
              return;
            }

            setMessage("Préparation de la photo…");
            const prepared = await prepareImage(chosen);
            if (prepared.status === "error") {
              input.value = "";
              setMessage(prepared.message);
              return;
            }

            if (prepared.file !== chosen) {
              const transfer = new DataTransfer();
              transfer.items.add(prepared.file);
              input.files = transfer.files;
            }
            setPreview(URL.createObjectURL(prepared.file));
            setMessage(prepared.note);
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
