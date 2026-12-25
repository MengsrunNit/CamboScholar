import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/en";
import { cn } from "@/lib/cn";
import type { Resource, Taxonomy } from "./types";

const covers: Record<string, string> = {
  mathematics: "bg-subject-mathematics",
  science: "bg-subject-science",
  khmer: "bg-subject-khmer",
  english: "bg-subject-english",
  "social-studies": "bg-subject-social",
  ict: "bg-subject-ict",
};

type Props = { resource: Resource; taxonomy: Taxonomy; locale: Locale; t: Dictionary["resource"] };

// Cards do not link anywhere until the detail page exists (FE-2)
export function ResourceCard({ resource, taxonomy, locale, t }: Props) {
  const name = (terms: Taxonomy["subjects"], slug: string) =>
    terms.find((term) => term.slug === slug)?.name[locale] ?? slug;
  const size = new Intl.NumberFormat(locale, {
    style: "unit",
    unit: "megabyte",
    maximumFractionDigits: 1,
  }).format(resource.fileSizeBytes / 1_000_000);

  return (
    <Card padded={false} className="flex h-full flex-col overflow-hidden">
      <div className={cn("flex min-h-32 flex-col justify-between gap-3 p-4 text-surface", covers[resource.subject] ?? "bg-primary")}>
        <p className="text-sm">{name(taxonomy.subjects, resource.subject)}</p>
        <h3 lang={resource.textLanguage} className="text-lg font-semibold">
          {resource.title}
        </h3>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p lang={resource.textLanguage} className="text-sm text-text-muted">
          {resource.author}
        </p>
        <div className="flex flex-wrap gap-2">
          <Badge>{t.languages[resource.language]}</Badge>
          {resource.levels.map((level) => (
            <Badge key={level}>{name(taxonomy.levels, level)}</Badge>
          ))}
        </div>
        <p className="mt-auto text-sm text-text-muted">
          PDF, {size}
        </p>
      </div>
    </Card>
  );
}
