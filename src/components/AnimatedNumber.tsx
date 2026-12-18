"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Nombre qui « compte » de 0 jusqu'à sa valeur quand il entre à l'écran.
 * Le rendu serveur montre déjà la valeur finale (lisible sans JavaScript),
 * et rien ne bouge si la personne a demandé de réduire les animations.
 */
export function AnimatedNumber({
  value,
  locale,
  decimals = 0,
  duration = 1200,
}: {
  value: number;
  locale: string;
  decimals?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    // Encore hors écran : on part de 0 sans que cela se voie.
    if (node.getBoundingClientRect().top > window.innerHeight) {
      setShown(0);
    }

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
      { threshold: 0.4 },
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
