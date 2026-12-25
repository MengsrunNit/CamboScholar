import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/en";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Header({ locale, t }: { locale: Locale; t: Dictionary["header"] }) {
  return (
    <header className="border-b border-border bg-surface">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:block focus:px-4 focus:py-3 focus:text-primary"
      >
        {t.skipToContent}
      </a>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-3 px-4 py-2">
        <Link href={`/${locale}`} lang="en" className="inline-flex min-h-11 items-center text-lg font-semibold text-primary">
          CamboScholar
        </Link>
        <div className="flex items-center gap-1">
          <Link href={`/${locale}/resources`} className="inline-flex min-h-11 items-center rounded-control px-2 hover:bg-primary-tint">
            {t.library}
          </Link>
          <LanguageSwitcher current={locale} label={t.language} />
        </div>
      </div>
    </header>
  );
}
