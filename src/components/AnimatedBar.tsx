"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Barre de pourcentage qui se remplit dès que la personne arrive sur la section.
 * Sans JavaScript ou avec animations réduites, elle est pleine d'emblée.
 */
export function AnimatedBar({ percent, color }: { percent: number; color: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(percent);

  useBeforePaint(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    setWidth(0);
    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          // Une image plus tard, pour que la transition parte bien de 0.
          frame = requestAnimationFrame(() => setWidth(percent));
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [percent]);

  return (
    <span ref={ref} className="block h-2.5 w-full overflow-hidden rounded-full bg-[rgb(176_204_242_/_14%)]">
      <span
        className="block h-full rounded-full transition-[width] duration-[1400ms] ease-out"
        style={{ width: `${width}%`, backgroundColor: color }}
      />
    </span>
  );
}
