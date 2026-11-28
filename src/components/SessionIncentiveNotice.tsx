"use client";

type PanelCopy = {
  amount: string;
  unit: string;
  headline: string;
  body: string;
  points: readonly string[];
};

/** Carte inscription : grand 100 à gauche, texte à droite. */
export function SessionIncentivePanel({ copy }: { copy: PanelCopy }) {
  return (
    <aside className="mx-auto mt-8 w-full max-w-3xl overflow-hidden rounded-2xl border border-[#c5d0e0] bg-white">
      <div className="grid items-stretch sm:grid-cols-[auto_minmax(0,1fr)]">
        <div className="relative flex min-h-[9.5rem] flex-col items-center justify-center bg-[#0033ad] px-8 py-7 text-white sm:min-w-[10.5rem] sm:px-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.22),transparent_55%)]"
          />
          <p className="relative text-[4.25rem] font-semibold leading-none tracking-[-0.05em] sm:text-[5rem]">
            {copy.amount}
          </p>
          <p className="relative mt-3 text-[1.25rem] font-semibold uppercase tracking-[0.14em] text-white/90 sm:text-[1.375rem]">
            {copy.unit}
          </p>
        </div>

        <div className="flex flex-col justify-center px-5 py-6 md:px-8 md:py-7">
          <p className="text-[1.375rem] font-semibold leading-[1.2] tracking-[-0.02em] text-[#1b2430] md:text-[1.5rem]">
            {copy.headline}
          </p>
          <p className="mt-2 text-[1.0625rem] leading-[1.6] text-[#3e4c63]">{copy.body}</p>
          <ul className="mt-4 space-y-2">
            {copy.points.map((point) => (
              <li key={point} className="flex items-center gap-2.5 text-[0.9375rem] leading-[1.45] text-[#1b2430]">
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-[#0033ad]"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
