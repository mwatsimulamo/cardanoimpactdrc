"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Barre de pourcentage qui se remplit quand elle entre à l'écran.
 * Sans JavaScript ou avec animations réduites, elle est pleine d'emblée.
 */
export function AnimatedBar({ percent, color }: { percent: number; color: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(percent);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    if (node.getBoundingClientRect().top <= window.innerHeight) {
      return;
    }

    setWidth(0);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          setWidth(percent);
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [percent]);

  return (
    <span ref={ref} className="block h-2.5 w-full overflow-hidden rounded-full bg-[rgb(176_204_242_/_14%)]">
      <span
        className="block h-full rounded-full transition-[width] duration-[1200ms] ease-out"
        style={{ width: `${width}%`, backgroundColor: color }}
      />
    </span>
  );
}
