"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type PodiumItem = { place: number; name: string; label: string };

type Copy = {
  eyebrow: string;
  title: string;
  lede: string;
  cta: string;
  close: string;
  reopen: string;
};

const medal: Record<number, { circle: string; pedestal: string; height: string; order: string }> = {
  1: { circle: "bg-[#F7D117] text-[#0b1736]", pedestal: "bg-[#0033AD] text-[#F7D117]", height: "h-20", order: "order-2" },
  2: { circle: "bg-[#c7d0dc] text-[#0b1736]", pedestal: "bg-[#2454D6] text-white", height: "h-14", order: "order-1" },
  3: { circle: "bg-[#c98a4b] text-[#0b1736]", pedestal: "bg-[#4d74de] text-white", height: "h-10", order: "order-3" },
};

const confettiColors = ["#F7D117", "#CE1126", "#5b8cff", "#3cc8c8", "#ffffff", "#f472b6"];

/**
 * Fenêtre « Résultats » : s'ouvre seule à la première visite (après publication),
 * se ferme avec Échap, le bouton ou un clic à côté, et ne revient pas d'elle-même
 * une fois fermée. Un petit bouton en bas à gauche permet de la rouvrir.
 * Elle ne s'ouvre ni sur la page Résultats ni dans l'admin.
 */
export function ResultsSpotlightDialog({
  storageKey,
  podium,
  resultsHref,
  copy,
}: {
  storageKey: string;
  podium: readonly PodiumItem[];
  resultsHref: string;
  copy: Copy;
}) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  // Ni sur la page Résultats, ni dans l'admin, ni dans l'espace d'équipe (/equipe, pas /equipes).
  const hidden = pathname.includes("/admin") || pathname.endsWith(resultsHref) || /\/equipe(\/|$)/.test(pathname);

  useEffect(() => {
    // Lecture du stockage local après le montage : voulu.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    if (hidden) {
      return;
    }

    let seen = false;
    try {
      seen = window.localStorage.getItem(storageKey) === "seen";
    } catch {
      seen = false;
    }
    if (seen) {
      return;
    }

    const timer = window.setTimeout(() => setOpen(true), 700);
    return () => window.clearTimeout(timer);
  }, [hidden, storageKey]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
    }
    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const close = useCallback(() => {
    setOpen(false);
    try {
      window.localStorage.setItem(storageKey, "seen");
    } catch {
      // Stockage indisponible (navigation privée) : on ferme quand même.
    }
  }, [storageKey]);

  if (!mounted || hidden) {
    return null;
  }

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="spotlight-pill fixed bottom-4 left-4 z-30 inline-flex items-center gap-2 rounded-full border-2 border-white bg-[#F7D117] px-4 py-2.5 text-[0.9375rem] font-bold text-[#0033AD] shadow-[0_10px_30px_rgb(0_0_0_/_35%)] transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:bottom-6 md:left-6"
        >
          <TrophyIcon className="size-5" />
          {copy.reopen}
        </button>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-labelledby="results-spotlight-title"
        onClose={close}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          // Clic sur le fond (hors de la carte) : on ferme.
          if (event.target === event.currentTarget) {
            close();
          }
        }}
        className="spotlight-dialog m-auto w-[min(34rem,calc(100vw-2rem))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-[rgb(5_11_31_/_78%)] backdrop:backdrop-blur-sm"
      >
        <div className="relative overflow-hidden rounded-3xl bg-white text-[#1b2430] shadow-[0_30px_80px_rgb(0_0_0_/_50%)]">
          {/* Confettis (masqués si les animations sont réduites) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden motion-reduce:hidden">
            {Array.from({ length: 34 }, (_, index) => (
              <span
                key={index}
                className="spotlight-confetti absolute top-0 block"
                style={{
                  left: `${(index * 37) % 100}%`,
                  width: index % 3 === 0 ? 6 : 8,
                  height: index % 3 === 0 ? 12 : 8,
                  borderRadius: index % 4 === 0 ? 9999 : 2,
                  backgroundColor: confettiColors[index % confettiColors.length],
                  animationDelay: `${(index % 9) * 110}ms`,
                  animationDuration: `${1800 + (index % 7) * 220}ms`,
                  ["--drift" as string]: `${((index % 5) - 2) * 22}px`,
                  ["--spin" as string]: `${index % 2 === 0 ? 540 : -540}deg`,
                }}
              />
            ))}
          </div>

          <header className="relative overflow-hidden bg-[linear-gradient(135deg,#0033AD_0%,#00268a_60%,#0b1736_100%)] px-6 pb-7 pt-6 text-center text-white">
            <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full bg-[#F7D117] opacity-20" />
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-14 -left-8 size-32 rounded-full bg-[#CE1126] opacity-25" />
            <button
              type="button"
              onClick={close}
              className="absolute right-3 top-3 z-30 inline-flex size-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <span className="sr-only">{copy.close}</span>
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
            <span className="spotlight-trophy relative mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-[#F7D117] text-[#0033AD] shadow-[0_10px_24px_rgb(0_0_0_/_30%)]">
              <TrophyIcon className="size-9" />
            </span>
            <p className="relative mt-4 text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-[#F7D117]">{copy.eyebrow}</p>
            <h2 id="results-spotlight-title" className="relative mt-1.5 text-[1.625rem] font-bold leading-tight md:text-[1.875rem]">
              {copy.title}
            </h2>
            <p className="relative mx-auto mt-2 max-w-sm text-[1rem] leading-[1.5] text-[#dfe8ff]">{copy.lede}</p>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-[linear-gradient(90deg,#0033AD_0_55%,#F7D117_55%_82%,#CE1126_82%_100%)]" />
          </header>

          <ol className="grid grid-cols-3 items-end gap-2 px-4 pt-6 sm:gap-3 sm:px-6">
            {podium.map((item) => {
              const tone = medal[item.place] ?? medal[3];
              return (
                <li key={item.place} className={`flex flex-col items-center text-center ${tone.order}`}>
                  <span
                    className={`inline-flex size-11 items-center justify-center rounded-full text-[1.125rem] font-bold shadow-md ring-4 ring-white ${tone.circle}`}
                    aria-hidden="true"
                  >
                    {item.place}
                  </span>
                  <p className="mt-2 min-h-[2.6em] text-[0.9375rem] font-bold leading-tight text-[#0b1736] [overflow-wrap:anywhere] sm:text-[1rem]">
                    <span className="sr-only">{item.label} : </span>
                    {item.name}
                  </p>
                  <span
                    aria-hidden="true"
                    className={`mt-2 flex w-full items-center justify-center rounded-t-xl text-[1.5rem] font-bold ${tone.pedestal} ${tone.height}`}
                  >
                    {item.place}
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-col gap-2.5 border-t border-[#dde4ee] px-6 py-5 sm:flex-row-reverse">
            <Link
              href={resultsHref}
              onClick={close}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0033AD] px-5 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-[#002688] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033AD]"
            >
              {copy.cta}
              <span aria-hidden="true">→</span>
            </Link>
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#c5d0e0] px-5 text-[0.9375rem] font-semibold text-[#1b2430] transition-colors hover:bg-[#f4f7fb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033AD]"
            >
              {copy.close}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
    </svg>
  );
}
