import type { Metadata } from "next";
import Link from "next/link";
import { blockTitle, justifiedText, sectionTitle, supportText } from "@/components/classes";
import { PageFrame, PageHeader } from "@/components/PageHeader";
import { getDictionary } from "@/content/get-dictionary";
import { isLocale, localePath, type Locale } from "@/lib/locales";
import { pageMetadata } from "@/lib/metadata";
import { reportFilesFor, type ReportFile } from "@/lib/research-report";
import type { Dictionary } from "@/content/types";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/rapport">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return {};
  }

  const dictionary = getDictionary(locale);
  return {
    ...pageMetadata(dictionary.report.title, dictionary.meta.siteName, locale, "rapport"),
    description: dictionary.report.lede,
  };
}

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export default async function ReportPage({ params }: PageProps<"/[locale]/rapport">) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    return null;
  }

  const dictionary = getDictionary(locale);
  const copy = dictionary.report;

  return (
    <PageFrame>
      <p className="inline-flex rounded-[2px] bg-[#F7D117] px-3 py-1 text-[0.8125rem] font-bold uppercase tracking-[0.06em] text-[#0033AD]">
        {copy.eyebrow}
      </p>
      <div className="mt-4">
        <PageHeader title={copy.title} lede={copy.lede} />
      </div>

      {/* Message clé du résumé exécutif */}
      <blockquote className="mt-8 rounded-xl border border-line border-l-4 border-l-[#F7D117] bg-canvas px-5 py-5 md:px-7">
        <p className="text-[1.125rem] font-semibold leading-[1.55] text-ink md:text-[1.25rem]">{copy.keyMessage}</p>
      </blockquote>

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {copy.facts.map((fact) => (
          <div key={fact.label} className="flex flex-col-reverse justify-end rounded-xl border border-line bg-canvas px-4 py-4">
            <dt className="mt-1 text-[0.9375rem] leading-[1.45] text-muted">{fact.label}</dt>
            <dd className="text-[2.25rem] font-bold leading-none tabular-nums text-[#F7D117]">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="report-versions" className="mt-14">
        <h2 id="report-versions" className={sectionTitle}>
          {copy.versionsTitle}
        </h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-2">
          {reportFilesFor(locale).map((file) => (
            <ReportCard key={file.locale} file={file} locale={locale} dictionary={dictionary} />
          ))}
        </ul>
      </section>

      <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-12">
        <div className="space-y-8">
          <section aria-labelledby="report-about">
            <h2 id="report-about" className={blockTitle}>
              {copy.aboutTitle}
            </h2>
            <p className={`mt-3 ${justifiedText}`}>{copy.about}</p>
          </section>
          <section aria-labelledby="report-how">
            <h2 id="report-how" className={blockTitle}>
              {copy.howToReadTitle}
            </h2>
            <p className={`mt-3 ${justifiedText}`}>{copy.howToRead}</p>
          </section>
          <p>
            <Link
              href={localePath(locale, "resultats")}
              className={`inline-flex min-h-11 items-center gap-2 font-semibold text-brand underline decoration-brand/50 underline-offset-4 hover:decoration-brand ${focusRing}`}
            >
              {copy.resultsLink}
              <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>

        <section aria-labelledby="report-contents" className="rounded-xl border border-line bg-canvas px-5 py-6 md:px-7">
          <h2 id="report-contents" className={blockTitle}>
            {copy.contentsTitle}
          </h2>
          <p className={`mt-1 ${supportText}`}>{copy.contentsNote}</p>
          {copy.contents.map((group) => (
            <div key={group.group} className="mt-6">
              <h3 className="text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-[#F7D117]">{group.group}</h3>
              <ol className="mt-2 divide-y divide-line">
                {group.items.map((item) => (
                  <li key={item.number} className="flex items-baseline gap-3 py-2.5">
                    <span className="w-7 shrink-0 text-[0.9375rem] font-bold tabular-nums text-brand">{item.number}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[1rem] leading-[1.45] text-ink">{item.title}</span>
                      {item.detail ? (
                        <span className="mt-0.5 block text-[0.875rem] leading-[1.4] text-muted">{item.detail}</span>
                      ) : null}
                    </span>
                    {item.page ? (
                      <span className="shrink-0 text-[0.875rem] tabular-nums text-muted">p. {item.page}</span>
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      </div>
    </PageFrame>
  );
}

function ReportCard({ file, locale, dictionary }: { file: ReportFile; locale: Locale; dictionary: Dictionary }) {
  const copy = dictionary.report;
  const label = file.locale === "fr" ? copy.versionFr : copy.versionEn;

  return (
    <li className="flex gap-4 rounded-xl border border-line bg-canvas p-4 md:gap-5 md:p-5">
      <a
        href={file.pdf}
        target="_blank"
        rel="noopener noreferrer"
        className={`block w-28 shrink-0 overflow-hidden rounded-md border border-line sm:w-36 ${focusRing}`}
        tabIndex={-1}
        aria-hidden="true"
      >
        {/* Couverture extraite de la première page du PDF. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={file.cover} alt="" width={640} height={905} loading="lazy" decoding="async" className="h-auto w-full" />
      </a>
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-[1.1875rem] font-semibold leading-tight text-ink" lang={file.locale}>
          {label}
        </h3>
        <p className={`mt-1 ${supportText}`}>{copy.format.replace("{size}", file.size[locale])}</p>
        <div className="mt-auto flex flex-col gap-2 pt-4 sm:flex-row sm:flex-wrap">
          <a
            href={file.pdf}
            target="_blank"
            rel="noopener noreferrer"
            hrefLang={file.locale}
            className={`inline-flex min-h-11 items-center justify-center rounded-[2px] bg-action px-4 text-[0.9375rem] font-semibold text-white transition-colors duration-150 hover:bg-action-hover ${focusRing}`}
          >
            {copy.readOnline}
            <span className="sr-only">
              {" "}
              {label} ({dictionary.links.opensNewTab})
            </span>
          </a>
          <a
            href={file.pdf}
            download={file.downloadName}
            hrefLang={file.locale}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[2px] border border-line px-4 text-[0.9375rem] font-semibold text-ink transition-colors duration-150 hover:bg-surface ${focusRing}`}
          >
            <DownloadIcon />
            {copy.download}
            <span className="sr-only"> {label}</span>
          </a>
        </div>
      </div>
    </li>
  );
}

function DownloadIcon() {
  return (
    <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </svg>
  );
}
