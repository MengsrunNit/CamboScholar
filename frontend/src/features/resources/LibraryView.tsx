import Form from "next/form";
import Link from "next/link";
import { Button, buttonStyles } from "@/components/ui/Button";
import { CheckboxGroup } from "@/components/ui/CheckboxGroup";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/en";
import { FilterPanel } from "./FilterPanel";
import { libraryPath } from "./links";
import { activeFilterCount, languageOptions, sortOptions, toSearchString, type LibraryQuery } from "./query";
import { ResourceGrid } from "./ResourceGrid";
import { groupByYear, type SearchResult } from "./search";
import type { Taxonomy, Term } from "./types";

type Props = {
  locale: Locale;
  t: Dictionary;
  taxonomy: Taxonomy;
  query: LibraryQuery;
  result: SearchResult;
  summary: { years: number[]; total: number };
};

export function LibraryView({ locale, t, taxonomy, query, result, summary }: Props) {
  const path = libraryPath(locale);
  const text = t.library;
  const options = (terms: Term[]) => terms.map((term) => ({ value: term.slug, label: term.name[locale] }));
  const hrefFor = (page: number) => {
    const search = toSearchString({ ...query, page });
    return search ? `${path}?${search}` : path;
  };
  const filters = activeFilterCount(query);
  const number = new Intl.NumberFormat(locale);
  const resources = (n: number) =>
    n === 1 ? text.resultOne : text.resultMany.replace("{count}", number.format(n));
  const count = text.showing
    .replace("{shown}", number.format(result.total))
    .replace("{total}", number.format(summary.total));

  return (
    // A GET form, so it works before JavaScript loads. The key resets the fields when the address changes
    <Form
      action={path}
      key={toSearchString(query)}
      className="flex flex-col gap-4"
    >
      <div role="search" className="flex flex-col gap-2 sm:flex-row">
        <div className="flex-1">
          <SearchInput name="q" label={t.home.searchLabel} placeholder={t.home.searchPlaceholder} defaultValue={query.q} />
        </div>
        <Button type="submit">{t.home.searchButton}</Button>
      </div>

      <FilterPanel label={filters ? `${text.filters} (${filters})` : text.filters}>
        <CheckboxGroup legend={t.home.subjects} name="subject" options={options(taxonomy.subjects)} defaultSelected={query.subject} />
        <CheckboxGroup legend={t.home.categories} name="category" options={options(taxonomy.categories)} defaultSelected={query.category} />
        <CheckboxGroup
          legend={text.language}
          name="language"
          options={languageOptions.map((value) => ({ value, label: t.resource.languages[value] }))}
          defaultSelected={query.language}
        />
        <CheckboxGroup legend={t.home.levels} name="level" options={options(taxonomy.levels)} defaultSelected={query.level} />
        <Select
          name="year"
          label={text.year}
          defaultValue={query.year ? String(query.year) : ""}
          options={[
            { value: "", label: text.allYears },
            ...summary.years.map((year) => ({ value: String(year), label: String(year) })),
          ]}
        />
        <div className="flex w-full flex-wrap gap-2">
          <Button type="submit">{text.apply}</Button>
          <Link href={path} className={buttonStyles("text")}>
            {text.clear}
          </Link>
        </div>
      </FilterPanel>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p role="status">{count}</p>
          <div className="flex items-end gap-2">
            <Select
              name="sort"
              label={text.sort}
              defaultValue={query.sort}
              options={sortOptions.map((value) => ({ value, label: text.sortOptions[value] }))}
            />
            <Button type="submit" variant="secondary">
              {text.sortApply}
            </Button>
          </div>
        </div>
        {result.total === 0 ? (
          <EmptyState
            title={text.emptyTitle}
            description={text.emptyDescription}
            action={
              <Link href={path} className={buttonStyles("secondary")}>
                {text.clear}
              </Link>
            }
          />
        ) : (
          <>
            <h2 className="sr-only">{text.results}</h2>
            {groupByYear(result.items).map(({ year, items }) => (
              <section key={year} aria-labelledby={`year-${year}`} className="flex flex-col gap-3">
                <div className="flex items-center gap-4">
                  <h3 id={`year-${year}`} className="text-2xl font-semibold">
                    {year}
                  </h3>
                  <span aria-hidden="true" className="h-px flex-1 bg-border" />
                  <p className="text-text-muted">{resources(result.yearTotals[year])}</p>
                </div>
                <ResourceGrid resources={items} taxonomy={taxonomy} locale={locale} t={t.resource} headingLevel={4} />
              </section>
            ))}
            <Pagination current={result.page} total={result.totalPages} hrefFor={hrefFor} labels={t.pagination} />
          </>
        )}
      </div>
    </Form>
  );
}
