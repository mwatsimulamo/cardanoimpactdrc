"use client";

import { useEffect, useState } from "react";

/**
 * Repère « Aujourd'hui » sur la frise du calendrier.
 * La date est lue dans le navigateur (heure de Goma), jamais au rendu serveur :
 * une page mise en cache ne montre donc pas un jour périmé.
 * Hors de la période du programme, rien n'est affiché.
 */
function useGomaDayIndex(start: string, totalDays: number): number | null {
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lubumbashi",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const toUtc = (value: string) => {
      const [y, m, d] = value.split("-").map(Number);
      return Date.UTC(y, m - 1, d);
    };
    const offset = Math.round((toUtc(today) - toUtc(start)) / 86_400_000);
    // Lecture d'une valeur externe (horloge) après le montage : voulu.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIndex(offset >= 0 && offset < totalDays ? offset : null);
  }, [start, totalDays]);

  return index;
}

function leftPercent(index: number, totalDays: number): number {
  return ((index + 0.5) / totalDays) * 100;
}

/** Étiquette sous les numéros de jours (hauteur réservée : pas de saut de mise en page). */
export function PhaseTodayChip({ start, totalDays, label }: { start: string; totalDays: number; label: string }) {
  const index = useGomaDayIndex(start, totalDays);
  const left = index === null ? 0 : leftPercent(index, totalDays);

  return (
    <div className="relative h-6" aria-hidden="true">
      {index !== null ? (
        <span
          className={`absolute top-0.5 whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-[0.04em] text-[#0033AD] shadow ${
            left > 85 ? "-translate-x-full" : left < 15 ? "" : "-translate-x-1/2"
          }`}
          style={{ left: left > 85 ? `calc(${left}% + 0.5rem)` : `${left}%` }}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}

/** Trait vertical dans la piste d'une étape. */
export function PhaseTodayLine({ start, totalDays }: { start: string; totalDays: number }) {
  const index = useGomaDayIndex(start, totalDays);
  if (index === null) {
    return null;
  }

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-3 -top-3 z-10 w-0.5 -translate-x-1/2 bg-white/90 shadow-[0_0_8px_rgb(255_255_255_/_60%)]"
      style={{ left: `${leftPercent(index, totalDays)}%` }}
    />
  );
}
