import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/en";
import { cn } from "@/lib/cn";
import { formatFileSize, subjectCovers, termName } from "./format";
import { resourcePath } from "./links";
import type { Resource, Taxonomy } from "./types";

type Props = {
  resource: Resource;
  taxonomy: Taxonomy;
  locale: Locale;
  t: Dictionary["resource"];
  /** 4 where cards sit under a year heading */
  headingLevel?: 3 | 4;
};

// The title is the link, stretched over the card so the whole card can be pressed
export function ResourceCard({ resource, taxonomy, locale, t, headingLevel = 3 }: Props) {
  const Title = `h${headingLevel}` as const;
  const size = formatFileSize(resource.fileSizeBytes, locale);

  return (
    <Card padded={false} className="relative flex h-full flex-col overflow-hidden hover:border-primary">
      {/* The bar's colour repeats the subject, which is also written below */}
      <div aria-hidden="true" className={cn("h-1.5", subjectCovers[resource.subject] ?? "bg-primary")} />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap gap-2">
          <Badge>{t.languages[resource.language]}</Badge>
          {resource.levels.map((level) => (
            <Badge key={level}>{termName(taxonomy.levels, level, locale)}</Badge>
          ))}
        </div>
        <Title lang={resource.textLanguage} className="text-lg font-semibold">
          <Link href={resourcePath(locale, resource.slug)} className="after:absolute after:inset-0">
            {resource.title}
          </Link>
        </Title>
        <p className="mt-auto text-sm text-text-muted">
          {termName(taxonomy.subjects, resource.subject, locale)} · {resource.year} · PDF, {size}
        </p>
      </div>
    </Card>
  );
}
