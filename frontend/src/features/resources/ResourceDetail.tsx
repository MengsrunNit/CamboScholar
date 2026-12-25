import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/en";
import { cn } from "@/lib/cn";
import { formatDate, formatFileSize, subjectCovers, termName } from "./format";
import { filterLink, libraryPath } from "./links";
import type { Resource, Taxonomy } from "./types";

type Props = { resource: Resource; taxonomy: Taxonomy; locale: Locale; t: Dictionary["resource"] };

const linkStyle = "text-primary underline underline-offset-4";

export function ResourceDetail({ resource, taxonomy, locale, t }: Props) {
  const facts: { label: string; value: ReactNode }[] = [
    { label: t.author, value: <span lang={resource.textLanguage}>{resource.author}</span> },
    {
      label: t.subject,
      value: (
        <Link href={filterLink(locale, "subject", resource.subject)} className={linkStyle}>
          {termName(taxonomy.subjects, resource.subject, locale)}
        </Link>
      ),
    },
    {
      label: t.category,
      value: (
        <Link href={filterLink(locale, "category", resource.category)} className={linkStyle}>
          {termName(taxonomy.categories, resource.category, locale)}
        </Link>
      ),
    },
    { label: t.year, value: resource.year },
    { label: t.added, value: formatDate(resource.publishedAt, locale) },
    { label: t.file, value: `PDF, ${formatFileSize(resource.fileSizeBytes, locale)}` },
    { label: t.source, value: resource.source },
    { label: t.attribution, value: <span lang={resource.textLanguage}>{resource.attribution}</span> },
    { label: t.licence, value: resource.licence },
  ];

  return (
    <article className="flex flex-col gap-5">
      <Link href={libraryPath(locale)} className={cn(linkStyle, "inline-flex min-h-11 items-center self-start")}>
        {t.back}
      </Link>
      <div aria-hidden="true" className={cn("h-2 rounded-control", subjectCovers[resource.subject] ?? "bg-primary")} />
      <div className="flex flex-wrap gap-2">
        <Badge>{t.languages[resource.language]}</Badge>
        {resource.levels.map((level) => (
          <Badge key={level}>{termName(taxonomy.levels, level, locale)}</Badge>
        ))}
      </div>
      <h1 lang={resource.textLanguage} className="text-2xl font-semibold text-primary">
        {resource.title}
      </h1>
      <p lang={resource.textLanguage}>{resource.description}</p>
      <dl className="grid gap-x-6 gap-y-3 rounded-card border border-border bg-surface p-4 sm:grid-cols-[max-content_1fr]">
        {facts.map(({ label, value }) => (
          <div key={label} className="flex flex-col sm:contents">
            <dt className="text-text-muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-text-muted">{t.readingLater}</p>
    </article>
  );
}
