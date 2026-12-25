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
import type { SearchResult } from "./search";
import type { Taxonomy, Term } from "./types";

type Props = {
  locale: Locale;
  t: Dictionary;
  taxonomy: Taxonomy;
  query: LibraryQuery;
  result: SearchResult;
};

export function LibraryView({ locale, t, taxonomy, query, result }: Props) {
  const path = libraryPath(locale);
  const text = t.library;
  const options = (terms: Term[]) => terms.map((term) => ({ value: term.slug, label: term.name[locale] }));
  const hrefFor = (page: number) => {
    const search = toSearchString({ ...query, page });
    return search ? `${path}?${search}` : path;
  };
  const filters = activeFilterCount(query);
  const count =
    result.total === 1
      ? text.resultOne
      : text.resultMany.replace("{count}", new Intl.NumberFormat(locale).format(result.total));

  return (
    // A GET form, so it works before JavaScript loads. The key resets the fields when the address changes
    <Form
      action={path}
      key={toSearchString(query)}
      className="grid items-start gap-4 lg:grid-cols-[16rem_1fr] lg:gap-x-8"
    >
      <div role="search" className="flex flex-col gap-2 sm:flex-row lg:col-start-2">
        <div className="flex-1">
          <SearchInput name="q" label={t.home.searchLabel} placeholder={t.home.searchPlaceholder} defaultValue={query.q} />
        </div>
        <Button type="submit">{t.home.searchButton}</Button>
      </div>

      <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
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
          <Button type="submit">{text.apply}</Button>
          <Link href={path} className={buttonStyles("text")}>
            {text.clear}
          </Link>
        </FilterPanel>
      </div>

      <div className="flex flex-col gap-4 lg:col-start-2">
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
            <ResourceGrid resources={result.items} taxonomy={taxonomy} locale={locale} t={t.resource} />
            <Pagination current={result.page} total={result.totalPages} hrefFor={hrefFor} labels={t.pagination} />
          </>
        )}
      </div>
    </Form>
  );
}
