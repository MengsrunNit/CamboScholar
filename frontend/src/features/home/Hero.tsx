import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/SearchInput";
import { libraryPath } from "@/features/resources/links";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/en";

export function Hero({ locale, t }: { locale: Locale; t: Dictionary["home"] }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 py-6 text-center">
      <h1 className="text-3xl font-semibold text-primary">{t.title}</h1>
      <p className="text-lg">{t.intro}</p>
      {/* A plain GET form, so search works before JavaScript loads */}
      <form action={libraryPath(locale)} role="search" className="flex flex-col gap-2 sm:flex-row">
        <div className="flex-1 text-left">
          <SearchInput name="q" label={t.searchLabel} placeholder={t.searchPlaceholder} />
        </div>
        <Button type="submit">{t.searchButton}</Button>
      </form>
    </div>
  );
}
