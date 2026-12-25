"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { localeCookie, localeNames, locales, localizedPath, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

type Props = { current: Locale; label: string };

const oneYear = 60 * 60 * 24 * 365;

function remember(locale: Locale) {
  document.cookie = `${localeCookie}=${locale}; path=/; max-age=${oneYear}; samesite=lax`;
}

function Links({ current, label, query }: Props & { query: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label={label}>
      <ul className="flex gap-1">
        {locales.map((locale) => (
          <li key={locale}>
            <Link
              href={localizedPath(pathname, locale, query)}
              lang={locale}
              aria-current={locale === current ? "true" : undefined}
              onClick={() => remember(locale)}
              className={cn(
                "inline-flex min-h-11 items-center rounded-control px-3",
                locale === current
                  ? "bg-primary-tint font-semibold text-primary"
                  : "hover:bg-primary-tint",
              )}
            >
              {localeNames[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function LinksKeepingQuery(props: Props) {
  return <Links {...props} query={useSearchParams().toString()} />;
}

export function LanguageSwitcher(props: Props) {
  // The query is only known in the browser on pre-rendered pages
  return (
    <Suspense fallback={<Links {...props} query="" />}>
      <LinksKeepingQuery {...props} />
    </Suspense>
  );
}
