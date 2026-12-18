"use client";

import { useEffect, useState } from "react";

/**
 * Trait « Aujourd'hui » sur la frise du calendrier.
 * La date est lue dans le navigateur (heure de Goma), jamais au rendu serveur :
 * une page mise en cache ne montre donc pas un jour périmé.
 * Hors de la période du programme, rien n'est affiché.
 */
export function PhaseTodayMarker({
  start,
  totalDays,
  label,
}: {
  start: string;
  totalDays: number;
  label: string;
}) {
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

  if (index === null) {
    return null;
  }

  const left = ((index + 0.5) / totalDays) * 100;
  const nearEnd = left > 80;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-8 -top-1 z-10 w-0"
      style={{ left: `${left}%` }}
    >
      <span className="absolute bottom-6 top-0 left-0 w-0.5 -translate-x-1/2 rounded-full bg-white shadow-[0_0_10px_rgb(255_255_255_/_70%)]" />
      <span
        className={`absolute bottom-0 whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-[0.04em] text-[#0033AD] shadow ${
          nearEnd ? "right-0 translate-x-2" : "left-0 -translate-x-1/2"
        }`}
      >
        {label}
      </span>
      <span className="absolute -top-1 left-0 size-2.5 -translate-x-1/2 rounded-full bg-white" />
    </div>
  );
}
