import Link from "next/link";
import type { Dictionary } from "@/content/types";
import { localePath, type Locale } from "@/lib/locales";
import { reportFilesFor } from "@/lib/research-report";

/**
 * Encart vers le rapport de recherche 2026.
 * « dark » : accueil (fond constellation) ; « light » : page Résultats (fond blanc).
 */
export function ReportTeaser({
  locale,
  dictionary,
  tone,
  className = "",
}: {
  locale: Locale;
  dictionary: Dictionary;
  tone: "dark" | "light";
  className?: string;
}) {
  const copy = dictionary.report;
  const cover = reportFilesFor(locale)[0]?.cover;
  const dark = tone === "dark";

  return (
    <section
      aria-labelledby={`report-teaser-${tone}`}
      className={`flex flex-col gap-5 rounded-xl border px-5 py-5 sm:flex-row sm:items-center md:px-7 ${
        dark ? "border-line border-t-[3px] border-t-[#F7D117] bg-canvas" : "border-[#c5d0e0] border-l-[5px] border-l-[#F7D117] bg-[#f7f9fc]"
      } ${className}`}
    >
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover}
          alt=""
          width={640}
          height={905}
          loading="lazy"
          decoding="async"
          className={`hidden h-auto w-20 shrink-0 rounded-md border sm:block ${dark ? "border-line" : "border-[#c5d0e0]"}`}
        />
      ) : null}
      <div className="min-w-0 flex-1">
        <h2
          id={`report-teaser-${tone}`}
          className={`text-[1.25rem] font-semibold leading-tight ${dark ? "text-ink" : "text-[#0b1736]"}`}
        >
          {copy.teaserTitle}
        </h2>
        <p className={`mt-1.5 text-[1rem] leading-[1.55] ${dark ? "text-muted" : "text-[#3e4c63]"}`}>{copy.teaserText}</p>
      </div>
      <Link
        href={localePath(locale, "rapport")}
        className={`inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-[2px] bg-action px-5 text-[0.9375rem] font-semibold text-white transition-colors duration-150 hover:bg-action-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
          dark ? "focus-visible:outline-white" : "focus-visible:outline-[#0033AD]"
        }`}
      >
        {copy.teaserCta}
        <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
