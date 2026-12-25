import { Chip } from "@/components/ui/Chip";
import { filterLink, type FilterKey } from "@/features/resources/links";
import type { Term } from "@/features/resources/types";
import type { Locale } from "@/i18n/config";

type Props = { title: string; filter: FilterKey; terms: Term[]; locale: Locale };

export function Shortcuts({ title, filter, terms, locale }: Props) {
  return (
    <section aria-labelledby={`${filter}-heading`} className="flex flex-col gap-3">
      <h2 id={`${filter}-heading`} className="text-xl font-semibold">
        {title}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {terms.map((term) => (
          <li key={term.slug}>
            <Chip href={filterLink(locale, filter, term.slug)}>{term.name[locale]}</Chip>
          </li>
        ))}
      </ul>
    </section>
  );
}
