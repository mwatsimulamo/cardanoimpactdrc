import { forumArticleTemplateDownloadPath, forumArticleTemplateHref } from "@/lib/forum-article-template";

export function ForumArticleTemplateBanner({
  eyebrow,
  title,
  lede,
  viewLabel,
  downloadLabel,
  showViewLink = true,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  viewLabel: string;
  downloadLabel: string;
  showViewLink?: boolean;
}) {
  return (
    <aside
      className="mt-8 overflow-hidden rounded-xl border-2 border-[#0033ad] bg-[#0033ad] shadow-[0_12px_28px_rgb(0_51_173_/_22%)]"
      aria-label={title}
    >
      <div className="border-b border-[#F7D117] bg-[#F7D117] px-5 py-2.5 md:px-6">
        <p className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-[#0033ad]">{eyebrow}</p>
      </div>
      <div className="px-5 py-5 md:px-6 md:py-6">
        <p className="text-[1.125rem] font-semibold leading-snug text-white md:text-[1.25rem]">{title}</p>
        <p className="mt-3 text-[1rem] leading-[1.6] text-white/92 md:text-justify">{lede}</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {showViewLink ? (
            <a
              className="inline-flex min-h-12 items-center justify-center rounded-[2px] bg-[#F7D117] px-5 text-[0.9375rem] font-semibold text-[#0033ad] transition-colors hover:bg-[#ffe45a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7D117]"
              href={forumArticleTemplateHref}
            >
              {viewLabel}
            </a>
          ) : null}
          <a
            className="inline-flex min-h-12 items-center justify-center rounded-[2px] border border-white/70 bg-transparent px-5 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            href={forumArticleTemplateDownloadPath}
            download
          >
            {downloadLabel}
          </a>
        </div>
      </div>
    </aside>
  );
}
