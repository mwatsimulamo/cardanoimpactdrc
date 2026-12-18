"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// useLayoutEffect côté navigateur seulement (pas d'avertissement au rendu serveur).
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Nombre qui « compte » de 0 jusqu'à sa valeur, comme un compteur, dès que
 * la personne arrive sur la section (aussi si elle est déjà visible au chargement).
 * Le rendu serveur montre la valeur finale (lisible sans JavaScript), et rien
 * ne bouge si la personne a demandé de réduire les animations.
 */
export function AnimatedNumber({
  value,
  locale,
  decimals = 0,
  duration = 1400,
}: {
  value: number;
  locale: string;
  decimals?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useBeforePaint(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    // Remise à 0 avant le premier affichage : pas de saut visible.
    setShown(0);
    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) {
          return;
        }
        observer.disconnect();
        const started = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - started) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          setShown(value * eased);
          if (progress < 1) {
            frame = requestAnimationFrame(tick);
          }
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.1 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, duration]);

  const format = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span ref={ref} className="tabular-nums">
      {format.format(shown)}
    </span>
  );
}
