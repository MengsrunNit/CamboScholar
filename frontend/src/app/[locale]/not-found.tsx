"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { defaultLocale, isLocale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";

// A not-found page receives no parameters, so it reads the language from the address
export default function NotFound() {
  const param = useParams<{ locale: string }>().locale;
  const locale = isLocale(param) ? param : defaultLocale;
  const t = dictionaries[locale].notFound;

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-2xl font-semibold text-primary">{t.title}</h1>
      <p className="mt-3">{t.description}</p>
      <Link href={`/${locale}`} className="mt-2 inline-flex min-h-11 items-center text-primary underline underline-offset-4">
        {t.home}
      </Link>
    </main>
  );
}
